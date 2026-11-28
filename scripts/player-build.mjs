// 构建可分发的静态站点（替代原 player-build.sh）。
//
//   node scripts/player-build.mjs [--version=xxx]
//
// 输出 dist/site/：
//   index.html            落地页（来自 website/）
//   player/index.html     WebView 应用（由 template.html 渲染）
//   player/loader.js      引导器
//   player/dist/          utils.js + CUELoader
//   player/*              其余 webview 静态资源（eruda / fa / ua-parser …）
//
// 与旧脚本的区别：不再 mv/rm 仓库根目录，全部在 dist/site 内完成，可重复执行。

import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const args = Object.fromEntries(
    process.argv.slice(2).map((a) => {
        const [k, v] = a.replace(/^--/, "").split("=");
        return [k, v ?? true];
    }),
);

const version = args.version || process.env.BN_VERSION || "player";
const rel = (p) => path.join(root, p);
const log = (t, m) => console.log(`[${t}] ${m}`);
const fail = (m) => {
    console.error(`[error] ${m}`);
    process.exit(1);
};

const siteDir = rel("dist/site");
const playerDir = path.join(siteDir, "player");

fs.rmSync(siteDir, { recursive: true, force: true });
fs.mkdirSync(playerDir, { recursive: true });

// 1. 静态资源（版本管理在 version/assets/webview 里）
const webview = rel("version/assets/webview");
if (!fs.existsSync(webview)) fail("缺少 version/assets/webview，无法构建 player");

for (const name of fs.readdirSync(webview)) {
    const from = path.join(webview, name);
    if (!fs.statSync(from).isFile()) continue; // 子目录（better-nemo）后面单独覆盖
    if (name === "workspace.html") continue;
    fs.copyFileSync(from, path.join(playerDir, name));
}

// 2. 渲染 index.html（player 入口）
const template = fs.readFileSync(rel("template.html"), "utf8");
if (!template.includes("{{VERSION}}")) fail("template.html 缺少 {{VERSION}}");
fs.writeFileSync(path.join(playerDir, "index.html"), template.replaceAll("{{VERSION}}", version));

// 2.5 根目录样式（loader.js 会 loadStyle("style.css")）
if (fs.existsSync(rel("style.css"))) fs.copyFileSync(rel("style.css"), path.join(playerDir, "style.css"));

// 3. 运行时产物（优先用 dist 的最新构建）
const runtime = [
    ["dist/loader.js", "loader.js"],
    ["dist/utils.js", "dist/utils.js"],
    ["dist/CUELoader.user.js", "dist/CUELoader.user.js"],
];
for (const [from, to] of runtime) {
    if (!fs.existsSync(rel(from))) fail(`缺少 ${from}，请先执行 npm run build`);
    const dst = path.join(playerDir, to);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(rel(from), dst);
}

// 4. 落地页
const website = rel("website");
if (fs.existsSync(website)) {
    for (const name of fs.readdirSync(website)) {
        const from = path.join(website, name);
        if (fs.statSync(from).isFile()) fs.copyFileSync(from, path.join(siteDir, name));
    }
}

const size = (dir) => {
    let total = 0;
    (function walk(p) {
        for (const n of fs.readdirSync(p)) {
            const f = path.join(p, n);
            const s = fs.statSync(f);
            s.isDirectory() ? walk(f) : (total += s.size);
        }
    })(dir);
    return (total / 1024 / 1024).toFixed(2);
};

log("player", `dist/site (version=${version}, ${size(siteDir)} MB)`);
log("player", "入口: dist/site/player/index.html");
