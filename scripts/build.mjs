// 统一构建入口：CUELoader（扩展引擎）+ BetterNemo（loader/utils）四类产物。
//
//   node scripts/build.mjs            一次性构建到 dist/（四个目标并行）
//   node scripts/build.mjs --watch    监听增量构建（每次重建后立即回写产物并同步）
//   node scripts/build.mjs --sync     构建后同步到运行时路径（仅 loader.js；其余留在 dist/ 由 loader 引用）
//   node scripts/build.mjs --min      BN 层也压缩（默认不压缩，便于真机排查）
//
// 实现说明：
//   - 所有目标都走 write:false + onEnd 自己落盘：这样 CUELoader 的 userscript 头
//     （meta.txt + base64.js + mdui.js）可以在每次重建时重新读取，watch 下改 vendor
//     也会触发热更新；banner 里的文件在入口的 onLoad 里挂进 esbuild 的 watch 依赖图。
//   - 路径全部基于脚本所在仓库根目录，不依赖执行时的 cwd。

import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { performance } from "node:perf_hooks";

const root = path.resolve(import.meta.dirname, "..");
const abs = (...parts) => path.join(root, ...parts);
const read = (rel) => fs.readFileSync(abs(rel), "utf8");

const argv = new Set(process.argv.slice(2));
const WATCH = argv.has("--watch");
const SYNC = argv.has("--sync");
const MIN_BN = argv.has("--min");

// CUELoader 的 userscript 头 + 两个 vendor（原样拼在入口文件前面，不参与模块转换）
const CUEL_BANNER_FILES = ["src/meta.txt", "src/vendor/base64.js", "src/vendor/mdui.js"];
// 源文件在 Windows 上会被 checkout 成 CRLF，统一成 LF，保证跨平台产物逐字节一致
const readCuelBanner = () => CUEL_BANNER_FILES.map((f) => read(f).replace(/\r\n/g, "\n")).join("\n") + "\n";

const cuelCommon = {
    entryPoints: ["src/index.js"],
    bundle: true,
    format: "iife",
    // 原代码本就直接跑在目标 WebView（含可选链），零降级保证等价
    target: "esnext",
    charset: "utf8",
    legalComments: "none",
};

const bnBanner = (src) => `// AUTO-GENERATED from ${src} — 请修改 bn/ 下的源码后重新 npm run build\n`;

const bnCommon = {
    bundle: true,
    format: "iife", // 以 classic script 注入，不能用 ESM（会改变执行时机）
    target: "esnext",
    charset: "utf8",
    legalComments: "none",
    sourcemap: false,
};

const targets = [
    {
        name: "cueloader",
        kind: "cuel",
        options: { ...cuelCommon, minify: false, outfile: "dist/CUELoader.user.js", metafile: true },
        meta: true,
        syncTo: null,
    },
    {
        name: "cueloader:min",
        kind: "cuel",
        options: { ...cuelCommon, minify: true, outfile: "dist/CUELoader.user.min.js" },
        syncTo: null,
    },
    {
        name: "bn:loader",
        kind: "bn",
        options: {
            ...bnCommon,
            entryPoints: ["bn/loader/index.js"],
            minify: MIN_BN,
            outfile: "dist/loader.js",
            banner: { js: bnBanner("bn/loader/") },
        },
        syncTo: "loader.js",
    },
    {
        name: "bn:utils",
        kind: "bn",
        options: {
            ...bnCommon,
            entryPoints: ["bn/utils/index.js"],
            minify: MIN_BN,
            outfile: "dist/utils.js",
            banner: { js: bnBanner("bn/utils/") },
        },
        syncTo: null,
    },
];

const formatBytes = (bytes) => (bytes / 1024).toFixed(1) + " KB";

function syncFile(from, to) {
    const dst = abs(to);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(abs(from), dst);
    return dst;
}

function writeTarget(t, result) {
    const output = result.outputFiles?.[0];
    if (!output) return null;

    // esbuild 的 banner 选项会在 banner 末尾补一个换行，这里手动拼接时保持同样格式
    const code = t.kind === "cuel" ? `${readCuelBanner()}\n${output.text}` : output.text;
    const outfile = abs(t.options.outfile);
    fs.mkdirSync(path.dirname(outfile), { recursive: true });
    fs.writeFileSync(outfile, code);

    if (t.meta && result.metafile) {
        // 手动拼接 banner 后 esbuild 的 bytes 只统计了模块代码，这里还原成完整产物大小
        const metaOut = result.metafile.outputs[t.options.outfile.replaceAll("\\", "/")];
        if (metaOut) metaOut.bytes = Buffer.byteLength(code);
        fs.writeFileSync(abs("dist/meta.json"), JSON.stringify(result.metafile, null, 2));
    }
    if (SYNC && t.syncTo) syncFile(t.options.outfile, t.syncTo);
    return Buffer.byteLength(code);
}

/** 给目标加 plugins：CUELoader 额外挂 banner 依赖 + 每次构建后自己落盘 / 同步 */
function pluginFor(t) {
    let startedAt = 0;
    return {
        name: `better-nemo:${t.name}`,
        setup(build) {
            if (t.kind === "cuel") {
                // banner 文件不在模块图里，重读入口并把它挂成 watch 依赖（入口内容原样返回，产物不变）
                build.onLoad({ filter: /[\\/]src[\\/]index\.js$/ }, (args) => ({
                    contents: fs.readFileSync(args.path, "utf8"),
                    loader: "js",
                    watchFiles: CUEL_BANNER_FILES.map((f) => abs(f)),
                }));
            }

            build.onStart(() => {
                startedAt = performance.now();
            });

            build.onEnd((result) => {
                if (result.errors.length) return;
                const bytes = writeTarget(t, result);
                if (bytes == null) return;
                if (WATCH) {
                    const ms = Math.round(performance.now() - startedAt);
                    const synced = SYNC && t.syncTo ? `  sync -> ${t.syncTo}` : "";
                    console.log(
                        `  rebuilt ${t.name.padEnd(14)} ${t.options.outfile.padEnd(30)} ${formatBytes(bytes).padStart(9)}  ${String(ms).padStart(4)} ms${synced}`,
                    );
                }
            });
        },
    };
}

/**
 * CUE-Player 是 cuel.min.js 的分发点（APK 从 pages.dev 固定 URL 注入），
 * 每次构建顺手比对一次指纹：落后就在构建输出里提醒，避免忘记
 * `npm run sync:player` 而让线上一直跑旧引擎。
 * 找不到同级 CUE-Player 时静默跳过（别人的 clone 里不报错）。
 */
function warnPlayerDrift() {
    const playerDir = process.env.CUE_PLAYER_DIR || path.resolve(root, "..", "CUE-Player");
    const manifest = path.join(playerDir, "cuel.version.json");
    if (!fs.existsSync(manifest)) return;
    try {
        const dist = abs("dist/CUELoader.user.min.js");
        const sha = crypto.createHash("sha256").update(fs.readFileSync(dist)).digest("hex");
        const recorded = JSON.parse(fs.readFileSync(manifest, "utf8")).sha256;
        if (recorded !== sha) {
            console.warn(`\n  ! CUE-Player/cuel.min.js 落后于本次构建（${String(recorded).slice(0, 12)}… vs ${sha.slice(0, 12)}…）`);
            console.warn("    需要发布时执行：npm run sync:player\n");
        }
    } catch {
        /* 清单损坏或不可读都不影响构建 */
    }
}

fs.mkdirSync(abs("dist"), { recursive: true });

const contexts = [];

try {
    if (WATCH) {
        for (const t of targets) {
            const context = await esbuild.context({
                ...t.options,
                absWorkingDir: root,
                write: false,
                plugins: [pluginFor(t)],
            });
            contexts.push(context);
        }
        // watch() 会先触发一次构建，之后每次文件变化重建时 onEnd 立即落盘 + 同步
        await Promise.all(contexts.map((c) => c.watch()));
        const cleanup = async () => {
            await Promise.all(contexts.map((c) => c.dispose()));
            process.exit(0);
        };
        process.once("SIGINT", cleanup);
        process.once("SIGTERM", cleanup);
        console.log("watching... (Ctrl+C 结束)");
    } else {
        const startedAt = performance.now();
        await Promise.all(
            targets.map((t) =>
                esbuild.build({
                    ...t.options,
                    absWorkingDir: root,
                    write: false,
                    plugins: [pluginFor(t)],
                }),
            ),
        );
        console.log(`build ok (${Math.round(performance.now() - startedAt)} ms):`);
        for (const t of targets) {
            const buf = fs.readFileSync(abs(t.options.outfile));
            const gzip = zlib.gzipSync(buf).length;
            console.log(
                `  ${t.name.padEnd(14)} ${t.options.outfile.padEnd(32)} ${formatBytes(buf.length).padStart(9)}  (gzip ${formatBytes(gzip)})`,
            );
        }
        if (SYNC) {
            for (const t of targets) {
                if (t.syncTo) console.log(`  sync  ${t.options.outfile} -> ${t.syncTo}`);
            }
        }
        warnPlayerDrift();
    }
} catch (err) {
    await Promise.all(contexts.map((c) => c.dispose().catch(() => {})));
    console.error(err?.message || err);
    process.exit(1);
}
