// 升级包打包：替代原 version/snapshot.py。
//
//   node scripts/package.mjs            构建 → 生成版本号 → 组装 → 打包（会询问确认）
//   node scripts/package.mjs --yes      非交互（CI 用）
//   node scripts/package.mjs --no-build 跳过构建，直接用现有产物
//   node scripts/package.mjs --no-dex   跳过 smali/dex
//
// 产物：version/快照<ver>升级包.zip + version/archive/<ver>.zip，并更新 version/latest.txt

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { execFileSync, spawnSync } from "node:child_process";
import { zipDirectory, zipAddFile } from "./lib/zip.mjs";

const root = process.cwd();
const argv = new Set(process.argv.slice(2));
const YES = argv.has("--yes");
const NO_BUILD = argv.has("--no-build");
const NO_DEX = argv.has("--no-dex");

const log = (tag, msg) => console.log(`[${tag}] ${msg}`);
const fail = (msg) => {
    console.error(`[error] ${msg}`);
    process.exit(1);
};
const rel = (p) => path.join(root, p);

// ---------- 0. 构建 ----------
if (!NO_BUILD) {
    log("build", "构建产物…");
    const r = spawnSync(process.execPath, ["scripts/build.mjs"], { stdio: "inherit", cwd: root });
    if (r.status !== 0) fail("构建失败，已中止打包");
    // 把压缩版 CUELoader 合成进 smali（注入内容随包走，不再依赖云端）
    const g = spawnSync(process.execPath, ["scripts/gen-inject-smali.mjs"], { stdio: "inherit", cwd: root });
    if (g.status !== 0) fail("生成注入 smali 失败，已中止打包");
}

// ---------- 1. 版本号 yyMMdd.N ----------
const d = new Date();
const pad = (n) => String(n).padStart(2, "0");
const datePrefix = `${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}.`;

const archiveDir = rel("version/archive");
fs.mkdirSync(archiveDir, { recursive: true });

let seq = 1;
for (const f of fs.readdirSync(archiveDir)) {
    if (!f.startsWith(datePrefix) || !f.endsWith(".zip")) continue;
    const n = Number(f.slice(datePrefix.length, -4));
    if (Number.isInteger(n) && n >= seq) seq = n + 1;
}
const version = datePrefix + seq;

log("version", `即将创建: ${version}`);
if (!YES) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const answer = await rl.question("继续？(y/N) ");
    rl.close();
    if (!/^y(es)?$/i.test(answer.trim())) {
        log("abort", "已取消");
        process.exit(0);
    }
}

// ---------- 2. 渲染 workspace.html ----------
const template = fs.readFileSync(rel("template.html"), "utf8");
if (!template.includes("{{VERSION}}")) fail("template.html 缺少 {{VERSION}} 占位符");
const html = template.replaceAll("{{VERSION}}", version);

const webview = rel("version/assets/webview");
fs.mkdirSync(webview, { recursive: true });
fs.writeFileSync(path.join(webview, "workspace.html"), html);
fs.writeFileSync(rel("workspace.html"), html);
log("render", "workspace.html (version/assets/webview + 根目录)");

// ---------- 3. 拷贝运行时产物 ----------
// 运行时文件统一放 webview 根的 dist/，与 loader.js 的引用路径一致。
const RUNTIME = [
    ["dist/loader.js", "loader.js"],
    // loader.js 会 loadStyle("style.css")，必须与 workspace.html 同目录
    ["style.css", "style.css"],
    ["dist/utils.js", "dist/utils.js"],
    ["dist/CUELoader.user.js", "dist/CUELoader.user.js"],
];
for (const [from, to] of RUNTIME) {
    const src = rel(from);
    if (!fs.existsSync(src)) fail(`缺少产物 ${from}，请先构建`);
    const dst = path.join(webview, to);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
}
log("copy", RUNTIME.map(([, to]) => to).join(", "));

// 旧包默认保留（避免误删历史产物），需要时显式 --clean
for (const f of fs.readdirSync(rel("version"))) {
    if (!f.endsWith(".zip")) continue;
    if (argv.has("--clean")) {
        fs.rmSync(rel(path.join("version", f)));
        log("clean", `删除旧包 ${f}`);
    } else {
        log("warn", `已存在旧包 ${f}（如需清理请加 --clean）`);
    }
}

// ---------- 4. 压缩 version/assets ----------
const zipFile = rel(path.join("version", `快照${version}升级包.zip`));
const { entries, bytes } = zipDirectory(rel("version/assets"), zipFile);
log("zip", `${path.basename(zipFile)} (${entries} 个文件, ${(bytes / 1024 / 1024).toFixed(2)} MB)`);

// ---------- 5. 可选：smali → dex ----------
if (NO_DEX) {
    log("dex", "已跳过 (--no-dex)");
} else {
    let smaliModified = false;
    try {
        const status = execFileSync("git", ["status", "-s"], { encoding: "utf8", cwd: root });
        smaliModified = /classes2?_smali|classes3_smali/.test(status);
    } catch {
        log("dex", "无法读取 git 状态，跳过");
    }

    if (!smaliModified) {
        log("dex", "未检测到 smali 修改，跳过");
    } else {
        const jar = process.env.SMALI_JAR || rel("build/lib/smali.jar");
        if (!fs.existsSync(jar)) {
            log("warn", `检测到 smali 修改，但找不到 ${path.relative(root, jar)}；已跳过 dex。`);
            log("warn", "可设置环境变量 SMALI_JAR 指向 smali.jar 后重跑，或手动把 dex 打进包。");
        } else {
            for (const name of ["classes", "classes2", "classes3"]) {
                const out = rel(`${name}.dex`);
                const r = spawnSync("java", ["-jar", jar, "assemble", rel(`${name}_smali/`), "-o", out], { stdio: "inherit" });
                if (r.status !== 0) {
                    log("warn", `${name}.dex 生成失败，跳过该文件`);
                    continue;
                }
                zipAddFile(zipFile, out, `${name}.dex`);
                fs.rmSync(out);
                log("dex", `${name}.dex 已加入包`);
            }
        }
    }
}

// ---------- 6. 归档 + latest ----------
const archive = path.join(archiveDir, `${version}.zip`);
fs.copyFileSync(zipFile, archive);
fs.writeFileSync(rel("version/latest.txt"), `version/archive/${version}.zip\n`);
log("archive", path.relative(root, archive));
log("latest", `version/latest.txt -> version/archive/${version}.zip`);
log("done", `打包完成: ${path.relative(root, zipFile)}`);
