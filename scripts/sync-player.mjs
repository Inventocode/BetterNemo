// 把 dist/CUELoader.user.min.js 同步到 CUE-Player（Cloudflare Pages 分发点），
// 提交并推送，让线上产物和本次构建一一对应。
//
//   npm run sync:player                      构建 → 拷贝 → 写指纹 → commit → push（一条命令发版）
//   node scripts/sync-player.mjs --no-push   只提交，不推（想先本机验证）
//   node scripts/sync-player.mjs --no-commit 只拷文件，不动 git
//   node scripts/sync-player.mjs --check     只比对，不写文件；落后则退出码 1
//   node scripts/sync-player.mjs --dry-run   打印将要做什么，不落盘
//
// 目标目录解析顺序：CUE_PLAYER_DIR 环境变量 → 与仓库同级的 ../CUE-Player。
//
// 为什么要有清单：CUE-Player 里的 cuel.min.js 会被 APK 以固定 URL 注入
// （https://cue-p.pages.dev/cuel.min.js）。只拷文件没有可验证的「来源」，
// 时间一长没人知道线上那份对应哪次构建。清单里存 sha256 + 源仓库 commit，
// CUE-Player 的 check-cuel.mjs 一比就能发现漂移。
//
// 注意：push 会触发 Pages 自动部署，等于上线。dist 里若混着还没提交的
// src/ 改动，先提交源码再同步。

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const argv = new Set(process.argv.slice(2));
const CHECK_ONLY = argv.has("--check");
const DRY_RUN = argv.has("--dry-run");
const NO_COMMIT = argv.has("--no-commit");
const NO_PUSH = argv.has("--no-push") || NO_COMMIT;

const SRC = "dist/CUELoader.user.min.js";
const FILE = "cuel.min.js";
const MANIFEST = "cuel.version.json";

const playerDir = process.env.CUE_PLAYER_DIR
    ? path.resolve(process.env.CUE_PLAYER_DIR)
    : path.resolve(root, "..", "CUE-Player");

const sha256 = (buffer) => crypto.createHash("sha256").update(buffer).digest("hex");

function git(args, cwd) {
    try {
        return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    } catch (err) {
        return null;
    }
}

/** 单独取 git 的 stderr：失败时给用户看真正原因（网络 / 凭据 / 无上游） */
function gitError(args, cwd) {
    try {
        execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
        return null;
    } catch (err) {
        const stderr = err.stderr ? String(err.stderr).trim() : "";
        return stderr || err.message;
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

const sameAsPrevious =
    previous &&
    previous.sha256 === hash &&
    fs.existsSync(targetPath) &&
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

const sourceCommit = git(["rev-parse", "--short", "HEAD"], root) || "unknown";
const sourceDirty = (git(["status", "--porcelain"], root) || "") !== "";

if (DRY_RUN) {
    console.log("[sync-player] --dry-run，不做任何修改");
    console.log("  拷贝：" + SRC + " -> " + targetPath);
    console.log("  清单：" + hash.slice(0, 12) + "…  sourceCommit=" + sourceCommit);
    if (sameAsPrevious) console.log("  内容与 CUE-Player 现有产物一致，不会产生新 commit");
    console.log("  commit：" + (NO_COMMIT ? "跳过（--no-commit）" : "有改动则提交"));
    console.log("  push  ：" + (NO_PUSH ? "跳过" : "提交后推送到 origin"));
    if (sourceDirty) console.warn("  ! BetterNemo 工作区有未提交改动，dist 可能含未发布代码");
    process.exit(0);
}

// 内容一致时连清单都不重写：syncedAt 一变就永远「有改动」，
// 每次发版都会刷出一个空提交（sha 没变、时间变了）。
if (sameAsPrevious) {
    console.log("[sync-player] 产物与 CUE-Player 现有内容一致，跳过拷贝");
} else {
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
                sourceCommit,
            },
            null,
            4,
        ) + "\n",
    );
    console.log("sync  " + SRC + " -> " + path.relative(root, targetPath));
    console.log("      sha256 " + (previous && previous.sha256 ? previous.sha256.slice(0, 12) + "… -> " : "") + hash.slice(0, 12) + "…");
    console.log("      " + (buffer.length / 1024).toFixed(1) + " KB  sourceCommit=" + sourceCommit);
    if (sourceDirty) {
        console.warn("[sync-player] 警告：BetterNemo 工作区有未提交改动，本次产物可能含未发布的源码改动");
    }
}

/* -------------------------------- commit -------------------------------- */

if (NO_COMMIT) {
    console.log("[sync-player] --no-commit，跳过提交；改完自行 commit + push");
    process.exit(0);
}

const message = "chore(cuel): sync cuel.min.js from BetterNemo@" + sourceCommit;
const dirty = git(["status", "--porcelain", "--", FILE, MANIFEST], playerDir);

if (dirty) {
    if (git(["add", FILE, MANIFEST], playerDir) === null) {
        console.error("[sync-player] git add 失败");
        process.exit(1);
    }
    const commitError = gitError(["commit", "-m", message], playerDir);
    if (commitError) {
        console.error("[sync-player] git commit 失败：");
        console.error("  " + commitError.replace(/\n/g, "\n  "));
        console.error("  常见原因：CUE-Player 里没配 user.name / user.email");
        process.exit(1);
    }
    console.log("[sync-player] 已提交：" + message);
} else {
    console.log("[sync-player] 产物无变化，跳过 commit");
}

/* --------------------------------- push --------------------------------- */

if (NO_PUSH) {
    console.log("[sync-player] --no-push，未推送。上线时执行：git -C \"" + playerDir + "\" push");
    process.exit(0);
}

const upstream = git(["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}"], playerDir);
const ahead = upstream ? Number(git(["rev-list", "--count", "@{u}..HEAD"], playerDir) || 0) : null;

if (upstream && ahead === 0) {
    console.log("[sync-player] 没有待推送的提交（" + upstream + " 已是最新）");
    process.exit(0);
}

const branch = git(["rev-parse", "--abbrev-ref", "HEAD"], playerDir) || "HEAD";
const pushArgs = upstream ? ["push"] : ["push", "-u", "origin", branch];

console.log(
    "[sync-player] 推送 " + branch + (upstream ? " -> " + upstream : "（首次，设置上游 origin/" + branch + "）") + " …",
);

const pushError = gitError(pushArgs, playerDir);
if (pushError) {
    console.error("[sync-player] push 失败（提交已留在本地）：");
    console.error("  " + pushError.replace(/\n/g, "\n  "));
    console.error("  网络 / 凭据修好后重试：git -C \"" + playerDir + "\" push");
    process.exit(1);
}

console.log("[sync-player] 已推送。Cloudflare Pages 会自动重新部署，稍后线上即生效。");
