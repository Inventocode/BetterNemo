// 把 dist/CUELoader.user.min.js 同步到 CUE-Player（Cloudflare Pages 分发点），
// 并写 cuel.version.json 指纹，让「线上跑的是哪份构建」可验证。
//
//   npm run sync:player            构建 + 同步（推荐）
//   node scripts/sync-player.mjs   只同步（需先 npm run build）
//   node scripts/sync-player.mjs --check   只比对，不写文件；落后则退出码 1
//   node scripts/sync-player.mjs --commit  同步后在 CUE-Player 里 git commit（不 push）
//
// 目标目录解析顺序：CUE_PLAYER_DIR 环境变量 → 与仓库同级的 ../CUE-Player。
//
// 为什么要有清单：CUE-Player 里的 cuel.min.js 会被 APK 以固定 URL 注入
// （https://cue-p.pages.dev/cuel.min.js）。只拷文件没有可验证的「来源」，
// 时间一长没人知道线上那份对应哪次构建。csv 化不如哈希实在：清单里存
// sha256 + 源仓库 commit，CUE-Player 的 check-cuel.mjs 一比就能发现漂移。

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const argv = new Set(process.argv.slice(2));
const CHECK_ONLY = argv.has("--check");
const COMMIT = argv.has("--commit");

const SRC = "dist/CUELoader.user.min.js";
const FILE = "cuel.min.js";
const MANIFEST = "cuel.version.json";

const playerDir = process.env.CUE_PLAYER_DIR
    ? path.resolve(process.env.CUE_PLAYER_DIR)
    : path.resolve(root, "..", "CUE-Player");

const sha256 = (buffer) => crypto.createHash("sha256").update(buffer).digest("hex");

function git(args, cwd) {
    try {
        return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
    } catch (err) {
        return null;
    }
}

if (!fs.existsSync(playerDir)) {
    if (CHECK_ONLY) {
        console.log("[sync-player] 跳过：找不到 CUE-Player 目录 " + playerDir);
        process.exit(0);
    }
    console.error("[sync-player] 找不到 CUE-Player 目录：" + playerDir);
    console.error("             用 CUE_PLAYER_DIR=/path/to/CUE-Player 指定");
    process.exit(2);
}

const srcPath = path.join(root, SRC);
if (!fs.existsSync(srcPath)) {
    console.error("[sync-player] 缺少 " + SRC + "，先执行 npm run build");
    process.exit(2);
}

const buffer = fs.readFileSync(srcPath);
const hash = sha256(buffer);

const targetPath = path.join(playerDir, FILE);
const manifestPath = path.join(playerDir, MANIFEST);

const previous = (() => {
    try {
        return JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    } catch (err) {
        return null;
    }
})();

const sameAsPrevious = previous && previous.sha256 === hash && fs.existsSync(targetPath) &&
    sha256(fs.readFileSync(targetPath)) === hash;

if (CHECK_ONLY) {
    if (sameAsPrevious) {
        console.log("[sync-player] OK  CUE-Player 已是最新（sha256=" + hash.slice(0, 12) + "…）");
        process.exit(0);
    }
    console.error("[sync-player] CUE-Player 落后于本次构建");
    console.error("  本次构建：" + hash.slice(0, 12) + "…  (" + (buffer.length / 1024).toFixed(1) + " KB)");
    console.error("  CUE-Player：" + ((previous && previous.sha256) || "无清单").slice(0, 12) + "…");
    console.error("  处理：npm run sync:player");
    process.exit(1);
}

const commit = git(["rev-parse", "--short", "HEAD"], root) || "unknown";

fs.copyFileSync(srcPath, targetPath);
fs.writeFileSync(
    manifestPath,
    JSON.stringify(
        {
            source: "BetterNemo/" + SRC,
            file: FILE,
            bytes: buffer.length,
            sha256: hash,
            syncedAt: new Date().toISOString(),
            sourceCommit: commit,
        },
        null,
        4,
    ) + "\n",
);

console.log("sync  " + SRC + " -> " + path.relative(root, targetPath));
console.log("      sha256 " + (previous && previous.sha256 ? previous.sha256.slice(0, 12) + "… -> " : "") + hash.slice(0, 12) + "…");
console.log("      " + (buffer.length / 1024).toFixed(1) + " KB  sourceCommit=" + commit);

if (COMMIT) {
    const status = git(["status", "--porcelain", "--", FILE, MANIFEST], playerDir);
    if (!status) {
        console.log("[sync-player] CUE-Player 无改动，跳过 commit");
    } else {
        git(["add", FILE, MANIFEST], playerDir);
        const message = "chore(cuel): sync cuel.min.js from BetterNemo@" + commit;
        const ok = git(["commit", "-m", message], playerDir);
        console.log(ok === null ? "[sync-player] commit 失败，请手动处理" : "[sync-player] 已提交：" + message);
    }
}

console.log("[sync-player] 记得在 CUE-Player 里提交并 push，Pages 才会更新线上产物。");
