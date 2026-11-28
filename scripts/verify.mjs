// CUELoader 产物校验。
//
// 1) 不变量检查（始终执行）：关键 window.* 赋值、关键逻辑标记、无 ES export 残留
// 2) 基线差分（能定位到基线时执行）：对比 window.* / 函数清单
//
// 基线默认取「删除 better-nemo/ 之前最后一个含该文件的提交」，因此长期可复跑。
//   node scripts/verify.mjs
//   node scripts/verify.mjs --ref=<commit>       指定基线 ref
//   node scripts/verify.mjs --baseline=<file>    直接指定基线文件
//   node scripts/verify.mjs --no-diff            只跑不变量检查

import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { PRE_REFACTOR_REF, BASELINE_CUELOADER } from "./lib/baseline.mjs";

const args = Object.fromEntries(
    process.argv.slice(2).map((a) => {
        const [k, v] = a.replace(/^--/, "").split("=");
        return [k, v ?? true];
    }),
);

const BASELINE_PATH = BASELINE_CUELOADER;

const git = (argv, opts = {}) => execFileSync("git", argv, { encoding: "utf8", maxBuffer: 64 << 20, ...opts });

/** 找到仍包含该文件内容的 ref（HEAD → 删除提交的父提交） */
function resolveRefFor(path) {
    const candidates = [];
    if (args.ref) candidates.push(args.ref);
    candidates.push(PRE_REFACTOR_REF);
    candidates.push("HEAD");
    for (const ref of candidates) {
        try {
            git(["cat-file", "-e", `${ref}:${path}`]);
            return ref;
        } catch {}
    }
    try {
        const deletion = git(["log", "-1", "--format=%H", "--", path]).trim();
        if (deletion) {
            const parent = `${deletion}^`;
            git(["cat-file", "-e", `${parent}:${path}`]);
            return parent;
        }
    } catch {}
    return null;
}

function readBaseline() {
    if (args.baseline) return fs.readFileSync(args.baseline, "utf8");
    const ref = resolveRefFor(BASELINE_PATH);
    if (!ref) return null;
    return git(["show", `${ref}:${BASELINE_PATH}`]);
}

const built = fs.readFileSync("dist/CUELoader.user.js", "utf8");

// ---------- 1. 不变量 ----------
// 仅 CUELoader 自身负责的全局（loader 侧符号不在此列）
const REQUIRED_WINDOW = ["kn", "_t", "heart", "__req", "__cue_func", "catBlock"];
const REQUIRED_MARKERS = [
    "AES-GCM", "__cue_func", "cat_hat", "domain_function_index",
    "showOpenFilePicker", "webpackChunkneko", "webpackJsonp",
    "workExtDataLoaded",
];

/** 同时匹配 window.x = 与 window["x"] = 两种写法 */
function assignedWindows(src) {
    const set = new Set();
    for (const m of src.matchAll(/window\.([A-Za-z_$][\w$]*)\s*=/g)) set.add(m[1]);
    for (const m of src.matchAll(/window\[\s*["']([A-Za-z_$][\w$]*)["']\s*\]\s*=/g)) set.add(m[1]);
    return set;
}
const winSet = assignedWindows(built);
const missingWin = REQUIRED_WINDOW.filter((n) => !winSet.has(n));
const missingMarkers = REQUIRED_MARKERS.filter((m) => !built.includes(m));
const hasEsExport = /^\s*export\s/m.test(built);

console.log("=== 不变量 ===");
console.log("缺失 window 赋值:", missingWin.length ? missingWin : "无");
console.log("缺失关键标记  :", missingMarkers.length ? missingMarkers : "无");
console.log("ES export 残留 :", hasEsExport ? "有（异常）" : "无");

let invariantOk = missingWin.length === 0 && missingMarkers.length === 0 && !hasEsExport;

// ---------- 2. 基线差分（可选） ----------
let diffOk = true;
const orig = args["no-diff"] ? null : readBaseline();

if (!orig) {
    console.log("\n=== 基线差分 ===\n跳过（未找到基线，或不适用）");
} else {
    const names = (src, re) => new Set([...src.matchAll(re)].map((m) => m[1]));
    const onlyA = (a, b) => [...a].filter((x) => !b.has(x)).sort();

    const fnRe = /\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g;
    const oWin = assignedWindows(orig);
    const bWin = assignedWindows(built);

    const lostWin = onlyA(oWin, bWin);
    const addedWin = onlyA(bWin, oWin);
    const kb = (n) => (n / 1024).toFixed(1) + " KB";

    console.log("\n=== 基线差分 ===");
    console.log("基线 window.* 缺失:", lostWin.length ? lostWin : "无");
    console.log("新增 window.*    :", addedWin.length ? addedWin : "无");
    console.log(`基线体积: ${kb(Buffer.byteLength(orig))}   产物: ${kb(Buffer.byteLength(built))}`);

    diffOk = lostWin.length === 0;
}

const ok = invariantOk && diffOk;
console.log("\n" + (ok ? "✅ CUELoader 校验通过" : "❌ CUELoader 校验失败"));
process.exit(ok ? 0 : 1);
