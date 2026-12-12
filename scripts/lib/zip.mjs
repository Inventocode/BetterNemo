// 极简 ZIP 写入器（无第三方依赖）：仅支持 deflate 压缩的普通文件，够用于升级包。
import zlib from "node:zlib";
import fs from "node:fs";
import path from "node:path";

const CRC_TABLE = (() => {
    const table = new Int32Array(256);
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        table[i] = c;
    }
    return table;
})();

export function crc32(buf) {
    let c = -1;
    for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
}

function dosDateTime(date) {
    const time = ((date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() / 2)) & 0xffff;
    const day = (((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()) & 0xffff;
    return { time, day };
}

/**
 * 将目录打包为 zip。条目名相对于 baseDir 的父目录，
 * 以复刻 Python 版 `relpath(file, dirname(sourceDir))` 的路径布局（assets/webview/...）。
 *
 * @param {string} sourceDir 要打包的目录
 * @param {string} outFile 输出 zip 路径
 * @returns {{entries:number, bytes:number}}
 */
export function zipDirectory(sourceDir, outFile) {
    const baseParent = path.dirname(path.resolve(sourceDir));
    const files = [];

    (function walk(dir) {
        for (const name of fs.readdirSync(dir).sort()) {
            const full = path.join(dir, name);
            const stat = fs.statSync(full);
            if (stat.isDirectory()) walk(full);
            else if (stat.isFile()) files.push(full);
        }
    })(sourceDir);

    const chunks = [];
    const central = [];
    let offset = 0;

    for (const file of files) {
        const name = path.relative(baseParent, file).split(path.sep).join("/");
        const data = fs.readFileSync(file);
        const deflated = zlib.deflateRawSync(data, { level: 9 });
        const useDeflate = deflated.length < data.length;
        const payload = useDeflate ? deflated : data;
        const crc = crc32(data);
        const { time, day } = dosDateTime(fs.statSync(file).mtime);

        const nameBuf = Buffer.from(name, "utf8");
        const local = Buffer.alloc(30);
        local.writeUInt32LE(0x04034b50, 0);
        local.writeUInt16LE(20, 4); // version needed
        local.writeUInt16LE(0x0800, 6); // UTF-8 flag
        local.writeUInt16LE(useDeflate ? 8 : 0, 8);
        local.writeUInt16LE(time, 10);
        local.writeUInt16LE(day, 12);
        local.writeUInt32LE(crc, 14);
        local.writeUInt32LE(payload.length, 18);
        local.writeUInt32LE(data.length, 22);
        local.writeUInt16LE(nameBuf.length, 26);
        local.writeUInt16LE(0, 28);

        chunks.push(local, nameBuf, payload);

        const cent = Buffer.alloc(46);
        cent.writeUInt32LE(0x02014b50, 0);
        cent.writeUInt16LE(20, 4);
        cent.writeUInt16LE(20, 6);
        cent.writeUInt16LE(0x0800, 8);
        cent.writeUInt16LE(useDeflate ? 8 : 0, 10);
        cent.writeUInt16LE(time, 12);
        cent.writeUInt16LE(day, 14);
        cent.writeUInt32LE(crc, 16);
        cent.writeUInt32LE(payload.length, 20);
        cent.writeUInt32LE(data.length, 24);
        cent.writeUInt16LE(nameBuf.length, 28);
        cent.writeUInt16LE(0, 30);
        cent.writeUInt16LE(0, 32);
        cent.writeUInt16LE(0, 34);
        cent.writeUInt16LE(0, 36);
        cent.writeUInt32LE(0, 38);
        cent.writeUInt32LE(offset, 42);
        central.push(cent, nameBuf);

        offset += local.length + nameBuf.length + payload.length;
    }

    const centralBuf = Buffer.concat(central);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(0, 4);
    end.writeUInt16LE(0, 6);
    end.writeUInt16LE(files.length, 8);
    end.writeUInt16LE(files.length, 10);
    end.writeUInt32LE(centralBuf.length, 12);
    end.writeUInt32LE(offset, 16);
    end.writeUInt16LE(0, 20);

    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    const all = Buffer.concat([...chunks, centralBuf, end]);
    fs.writeFileSync(outFile, all);
    return { entries: files.length, bytes: all.length };
}

/** 向已存在的 zip 追加单个文件（重写方式，天然去重） */
export function zipAddFile(zipFile, file, entryName) {
    const tmp = `${zipFile}.tmp`;
    const data = fs.readFileSync(file);
    const deflated = zlib.deflateRawSync(data, { level: 9 });
    const useDeflate = deflated.length < data.length;
    const payload = useDeflate ? deflated : data;
    const crc = crc32(data);
    const { time, day } = dosDateTime(new Date());
    const nameBuf = Buffer.from(entryName, "utf8");

    const existing = fs.readFileSync(zipFile);
    const eocd = existing.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
    if (eocd < 0) throw new Error("不是合法的 zip 文件");
    const count = existing.readUInt16LE(eocd + 10);
    const cdSize = existing.readUInt32LE(eocd + 12);
    const cdOffset = existing.readUInt32LE(eocd + 16);
    const cd = existing.subarray(cdOffset, cdOffset + cdSize);
    const body = existing.subarray(0, cdOffset);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(useDeflate ? 8 : 0, 8);
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(day, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(payload.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);

    const cent = Buffer.alloc(46);
    cent.writeUInt32LE(0x02014b50, 0);
    cent.writeUInt16LE(20, 4);
    cent.writeUInt16LE(20, 6);
    cent.writeUInt16LE(0x0800, 8);
    cent.writeUInt16LE(useDeflate ? 8 : 0, 10);
    cent.writeUInt16LE(time, 12);
    cent.writeUInt16LE(day, 14);
    cent.writeUInt32LE(crc, 16);
    cent.writeUInt32LE(payload.length, 20);
    cent.writeUInt32LE(data.length, 24);
    cent.writeUInt16LE(nameBuf.length, 28);
    cent.writeUInt16LE(0, 30);
    cent.writeUInt16LE(0, 32);
    cent.writeUInt16LE(0, 34);
    cent.writeUInt16LE(0, 36);
    cent.writeUInt32LE(0, 38);
    cent.writeUInt32LE(body.length, 42);

    const newCd = Buffer.concat([cd, cent, nameBuf]);
    // 新条目追加在 body 之后，中央目录的起始偏移必须越过这条新条目；
    // 写成 body.length 会让 EOCD 指向旧位置，后续再次追加时会覆盖前一条。
    const newCdOffset = body.length + local.length + nameBuf.length + payload.length;
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(0, 4);
    end.writeUInt16LE(0, 6);
    end.writeUInt16LE(count + 1, 8);
    end.writeUInt16LE(count + 1, 10);
    end.writeUInt32LE(newCd.length, 12);
    end.writeUInt32LE(newCdOffset, 16);
    end.writeUInt16LE(0, 20);

    fs.writeFileSync(tmp, Buffer.concat([body, local, nameBuf, payload, newCd, end]));
    fs.renameSync(tmp, zipFile);
}
