// 统一构建入口：CUELoader（扩展引擎）+ BetterNemo（loader/utils）四类产物。
//
//   node scripts/build.mjs            一次性构建到 dist/
//   node scripts/build.mjs --watch    监听增量构建
//   node scripts/build.mjs --sync     构建后同步到运行时路径（仅 loader.js；其余留在 dist/ 由 loader 引用）
//   node scripts/build.mjs --min      BN 层也压缩（默认不压缩，便于真机排查）

import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = process.cwd();
const argv = new Set(process.argv.slice(2));
const WATCH = argv.has("--watch");
const SYNC = argv.has("--sync");
const MIN_BN = argv.has("--min");

const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

// CUELoader 的 userscript 头 + 两个 vendor（原样注入，不参与模块转换）
const cuelBanner =
    read("src/meta.txt") + "\n" +
    read("src/vendor/base64.js") + "\n" +
    read("src/vendor/mdui.js") + "\n";

const cuelCommon = {
    entryPoints: ["src/index.js"],
    bundle: true,
    format: "iife",
    // 原代码本就直接跑在目标 WebView（含可选链），零降级保证等价
    target: "esnext",
    charset: "utf8",
    legalComments: "none",
    banner: { js: cuelBanner },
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
        options: { ...cuelCommon, minify: false, outfile: "dist/CUELoader.user.js", metafile: true },
        syncTo: null,
    },
    {
        name: "cueloader:min",
        options: { ...cuelCommon, minify: true, outfile: "dist/CUELoader.user.min.js" },
        syncTo: null,
    },
    {
        name: "bn:loader",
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

const kb = (file) => (fs.statSync(path.join(root, file)).size / 1024).toFixed(1) + " KB";

function syncOutputs() {
    for (const t of targets) {
        if (!t.syncTo) continue;
        const from = path.join(root, t.options.outfile);
        const to = path.join(root, t.syncTo);
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.copyFileSync(from, to);
        console.log(`  sync  ${t.options.outfile} -> ${t.syncTo}`);
    }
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
        const dist = path.join(root, "dist/CUELoader.user.min.js");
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

fs.mkdirSync(path.join(root, "dist"), { recursive: true });

if (WATCH) {
    const contexts = await Promise.all(targets.map((t) => esbuild.context(t.options)));
    await Promise.all(contexts.map((c) => c.watch()));
    if (SYNC) {
        // watch 下每次重建后同步：用 esbuild 插件更精确，这里用轮询保持实现简单可靠
        let snapshot = new Map();
        setInterval(() => {
            let dirty = false;
            for (const t of targets) {
                const f = path.join(root, t.options.outfile);
                if (!fs.existsSync(f)) continue;
                const stamp = fs.statSync(f).mtimeMs;
                if (snapshot.get(f) !== stamp) {
                    snapshot.set(f, stamp);
                    dirty = true;
                }
            }
            if (dirty) syncOutputs();
        }, 400);
    }
    console.log("watching... (Ctrl+C 结束)");
} else {
    for (const t of targets) {
        const result = await esbuild.build(t.options);
        if (result.metafile) {
            fs.writeFileSync(path.join(root, "dist/meta.json"), JSON.stringify(result.metafile, null, 2));
        }
    }
    console.log("build ok:");
    for (const t of targets) console.log(`  ${t.name.padEnd(14)} ${t.options.outfile.padEnd(32)} ${kb(t.options.outfile)}`);
    if (SYNC) syncOutputs();
    warnPlayerDrift();
}
