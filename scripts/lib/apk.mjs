// 极简 APK（zip）重打包器：只做三件事 —— 替换若干条目、丢掉旧签名、保证 stored 条目 4 字节对齐。
//
// 为什么不重新压缩整个包：APK 有 5980 个条目 / 228MB，dex、.so、assets 全部重压一遍要几十秒；
// 这里未替换的条目直接按原字节搬运（保留原压缩方式与 CRC），只对替换的条目重新 deflate。
//
// 为什么必须自己处理对齐：Android 11+ 要求 resources.arsc 未压缩且 4 字节对齐，
// 否则 INSTALL_PARSE_FAILED_NOT_APK / 解析失败。dex 尺寸变化会让后面的 stored 条目全部错位，
// 所以每个 stored 条目都重新算一次补白（额外字段 0xd935，与 aapt2 的做法一致）。

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { crc32 } from "./zip.mjs";

const SIG_RE = /^META-INF\/(MANIFEST\.MF|.*\.(SF|RSA|DSA|EC))$/i;
const ALIGN_EXTRA_ID = 0xd935;
/** stored 条目的对齐单位；Android 只要求 4，.so 若未压缩才需要 4096 */
const STORED_ALIGN = 4;

const readAt = (fd, buf, offset) => fs.readSync(fd, buf, 0, buf.length, offset);

/** 从尾部找 EOCD（正常 zip 一定在最后 64KB + 22 字节内） */
function locateEocd(fd, size) {
    const tailLen = Math.min(size, 66 * 1024);
    const tail = Buffer.alloc(tailLen);
    readAt(fd, tail, size - tailLen);
    for (let i = tailLen - 22; i >= 0; i--) {
        if (tail.readUInt32LE(i) !== 0x06054b50) continue;
        const cdOffset = tail.readUInt32LE(i + 16);
        // 偏移必须落在文件内，避免把数据里偶然出现的魔数当成 EOCD
        if (cdOffset <= size) return { tailStart: size - tailLen, eocdAt: i, cdOffset };
    }
    throw new Error("不是合法的 zip/apk：找不到 EOCD");
}

/** 解析中央目录 */
function parseCentral(buf) {
    const entries = [];
    let p = 0;
    while (p + 46 <= buf.length && buf.readUInt32LE(p) === 0x02014b50) {
        const nameLen = buf.readUInt16LE(p + 28);
        const extraLen = buf.readUInt16LE(p + 30);
        const commentLen = buf.readUInt16LE(p + 32);
        entries.push({
            versionMadeBy: buf.readUInt16LE(p + 4),
            versionNeeded: buf.readUInt16LE(p + 6),
            flags: buf.readUInt16LE(p + 8),
            method: buf.readUInt16LE(p + 10),
            time: buf.readUInt16LE(p + 12),
            date: buf.readUInt16LE(p + 14),
            crc: buf.readUInt32LE(p + 16),
            compSize: buf.readUInt32LE(p + 20),
            uncompSize: buf.readUInt32LE(p + 24),
            internalAttr: buf.readUInt16LE(p + 36),
            externalAttr: buf.readUInt32LE(p + 38),
            localOffset: buf.readUInt32LE(p + 42),
            name: buf.toString("utf8", p + 46, p + 46 + nameLen),
        });
        p += 46 + nameLen + extraLen + commentLen;
    }
    return entries;
}

export function readApkEntries(file) {
    const fd = fs.openSync(file, "r");
    try {
        const size = fs.fstatSync(fd).size;
        const { eocdAt, tailStart } = locateEocd(fd, size);
        const tail = Buffer.alloc(22);
        readAt(fd, tail, tailStart + eocdAt);
        const cdSize = tail.readUInt32LE(12);
        const cdOffset = tail.readUInt32LE(16);
        const cd = Buffer.alloc(cdSize);
        readAt(fd, cd, cdOffset);
        const entries = parseCentral(cd);
        // 补上 local header 里的实际数据偏移
        for (const e of entries) {
            const hdr = Buffer.alloc(30);
            readAt(fd, hdr, e.localOffset);
            const nameLen = hdr.readUInt16LE(26);
            const extraLen = hdr.readUInt16LE(28);
            e.dataOffset = e.localOffset + 30 + nameLen + extraLen;
        }
        return entries;
    } finally {
        fs.closeSync(fd);
    }
}

/** 让 dataOffset 落在 STORED_ALIGN 边界上的额外字段（长度 4 字节头 + 补白） */
function alignExtra(startPos, nameLen) {
    const headEnd = startPos + 30 + nameLen + 4;
    const pad = (STORED_ALIGN - (headEnd % STORED_ALIGN)) % STORED_ALIGN;
    const extra = Buffer.alloc(4 + pad);
    extra.writeUInt16LE(ALIGN_EXTRA_ID, 0);
    extra.writeUInt16LE(pad, 2);
    return extra;
}

/**
 * 重打包。
 *
 * @param {string} src 原始 APK
 * @param {string} dst 输出 APK（未签名）
 * @param {object} options
 * @param {Map<string, Buffer>} options.replace 条目名 → 新内容
 * @param {boolean} options.dropSignatures 丢掉 META-INF 里的 v1 签名（默认 true，重签前必须丢）
 * @returns {{entries:number, replaced:number, dropped:number, appended:string[], bytes:number}}
 */
export function rewriteApk(src, dst, { replace = new Map(), dropSignatures = true } = {}) {
    const fd = fs.openSync(src, "r");
    const outDir = path.dirname(dst);
    fs.mkdirSync(outDir, { recursive: true });
    const out = fs.openSync(dst, "w");
    const chunk = Buffer.alloc(1 << 20);
    let pos = 0;
    const write = (buf) => {
        if (buf.length) {
            fs.writeSync(out, buf);
            pos += buf.length;
        }
    };

    const pending = new Map(replace);
    const central = [];
    let replaced = 0;
    let dropped = 0;

    const emit = (name, meta, payloadWriter) => {
        // 名字、局部头、可选的补白都写完后才知道数据偏移，所以先写头再写数据
        const nameBuf = Buffer.from(name, "utf8");
        const localOffset = pos;
        const header = Buffer.alloc(30);
        header.writeUInt32LE(0x04034b50, 0);
        header.writeUInt16LE(meta.versionNeeded, 4);
        header.writeUInt16LE(meta.flags, 6);
        header.writeUInt16LE(meta.method, 8);
        header.writeUInt16LE(meta.time, 10);
        header.writeUInt16LE(meta.date, 12);
        header.writeUInt32LE(meta.crc, 14);
        header.writeUInt32LE(meta.compSize, 18);
        header.writeUInt32LE(meta.uncompSize, 22);
        header.writeUInt16LE(nameBuf.length, 26);
        header.writeUInt16LE(meta.extra.length, 28);
        write(header);
        write(nameBuf);
        write(meta.extra);
        payloadWriter();
        central.push({ name, nameBuf, localOffset, ...meta });
    };

    try {
        const size = fs.fstatSync(fd).size;
        const { eocdAt, tailStart } = locateEocd(fd, size);
        const tail = Buffer.alloc(22);
        readAt(fd, tail, tailStart + eocdAt);
        const cd = Buffer.alloc(tail.readUInt32LE(12));
        readAt(fd, cd, tail.readUInt32LE(16));

        for (const e of parseCentral(cd)) {
            if (dropSignatures && SIG_RE.test(e.name)) {
                dropped++;
                continue;
            }
            // 原 local header 里的 extra 只对未替换的条目有意义（uid/gid 之类的信息字段）
            const hdr = Buffer.alloc(30);
            readAt(fd, hdr, e.localOffset);
            const origNameLen = hdr.readUInt16LE(26);
            const origExtraLen = hdr.readUInt16LE(28);
            const dataOffset = e.localOffset + 30 + origNameLen + origExtraLen;

            const fresh = pending.get(e.name);
            if (fresh !== undefined) {
                pending.delete(e.name);
                replaced++;
                const deflated = zlib.deflateRawSync(fresh, { level: 9 });
                const useDeflate = deflated.length < fresh.length;
                const payload = useDeflate ? deflated : fresh;
                const method = useDeflate ? 8 : 0;
                const nameBuf = Buffer.from(e.name, "utf8");
                emit(
                    e.name,
                    {
                        versionNeeded: e.versionNeeded,
                        flags: e.flags & ~0x08,
                        method,
                        time: e.time,
                        date: e.date,
                        crc: crc32(fresh),
                        compSize: payload.length,
                        uncompSize: fresh.length,
                        extra: method === 0 ? alignExtra(pos, nameBuf.length) : Buffer.alloc(0),
                        internalAttr: e.internalAttr,
                        externalAttr: e.externalAttr,
                        versionMadeBy: e.versionMadeBy,
                    },
                    () => write(payload),
                );
                continue;
            }

            const nameBuf = Buffer.from(e.name, "utf8");
            let extra = Buffer.alloc(0);
            if (e.method === 0) {
                extra = alignExtra(pos, nameBuf.length);
            } else if (origExtraLen) {
                extra = Buffer.alloc(origExtraLen);
                readAt(fd, extra, e.localOffset + 30 + origNameLen);
            }
            emit(
                e.name,
                {
                    versionNeeded: e.versionNeeded,
                    flags: e.flags & ~0x08,
                    method: e.method,
                    time: e.time,
                    date: e.date,
                    crc: e.crc,
                    compSize: e.compSize,
                    uncompSize: e.uncompSize,
                    extra,
                    internalAttr: e.internalAttr,
                    externalAttr: e.externalAttr,
                    versionMadeBy: e.versionMadeBy,
                },
                () => {
                    let left = e.compSize;
                    let at = dataOffset;
                    while (left > 0) {
                        const n = Math.min(left, chunk.length);
                        fs.readSync(fd, chunk, 0, n, at);
                        write(chunk.subarray(0, n));
                        at += n;
                        left -= n;
                    }
                },
            );
        }

        // 基础包里没有的条目（例如首次给旧包补 assets/webview/xxx）追加在末尾
        const appended = [];
        for (const [name, data] of pending) {
            const deflated = zlib.deflateRawSync(data, { level: 9 });
            const useDeflate = deflated.length < data.length;
            const payload = useDeflate ? deflated : data;
            const method = useDeflate ? 8 : 0;
            const nameBuf = Buffer.from(name, "utf8");
            const now = new Date();
            emit(
                name,
                {
                    versionNeeded: 20,
                    flags: 0x0800,
                    method,
                    time: ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() / 2)) & 0xffff,
                    date: (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff,
                    crc: crc32(data),
                    compSize: payload.length,
                    uncompSize: data.length,
                    extra: method === 0 ? alignExtra(pos, nameBuf.length) : Buffer.alloc(0),
                    internalAttr: 0,
                    externalAttr: 0,
                    versionMadeBy: 20,
                },
                () => write(payload),
            );
            appended.push(name);
        }

        // 中央目录
        const cdStart = pos;
        for (const c of central) {
            const cent = Buffer.alloc(46);
            cent.writeUInt32LE(0x02014b50, 0);
            cent.writeUInt16LE(c.versionMadeBy, 4);
            cent.writeUInt16LE(c.versionNeeded, 6);
            cent.writeUInt16LE(c.flags, 8);
            cent.writeUInt16LE(c.method, 10);
            cent.writeUInt16LE(c.time, 12);
            cent.writeUInt16LE(c.date, 14);
            cent.writeUInt32LE(c.crc, 16);
            cent.writeUInt32LE(c.compSize, 20);
            cent.writeUInt32LE(c.uncompSize, 24);
            cent.writeUInt16LE(c.nameBuf.length, 28);
            cent.writeUInt16LE(0, 30);
            cent.writeUInt16LE(0, 32);
            cent.writeUInt16LE(0, 34);
            cent.writeUInt16LE(c.internalAttr, 36);
            cent.writeUInt32LE(c.externalAttr, 38);
            cent.writeUInt32LE(c.localOffset, 42);
            write(cent);
            write(c.nameBuf);
        }
        const end = Buffer.alloc(22);
        end.writeUInt32LE(0x06054b50, 0);
        end.writeUInt16LE(central.length, 8);
        end.writeUInt16LE(central.length, 10);
        end.writeUInt32LE(pos - cdStart, 12);
        end.writeUInt32LE(cdStart, 16);
        write(end);

        return { entries: central.length, replaced, dropped, appended, bytes: pos };
    } finally {
        fs.closeSync(out);
        fs.closeSync(fd);
    }
}
