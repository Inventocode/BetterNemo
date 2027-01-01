// BN 层等价校验：在 mock DOM 中分别加载「旧 loader.js + 旧 utils.js」与
// 「新 dist/loader.js + dist/utils.js」，对比全局暴露、BN_CUEL_BRIDGE 形状、
// Object.prototype 钩子、以及一次真实 API 调用（regBlocks）的结果。
//
// 用法：node scripts/verify-bn.mjs [--old-loader=path --old-utils=path]

import fs from "node:fs";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { PRE_REFACTOR_REF, BASELINE_LOADER, BASELINE_UTILS } from "./lib/baseline.mjs";

const args = Object.fromEntries(
    process.argv.slice(2).map((a) => {
        const [k, v] = a.replace(/^--/, "").split("=");
        return [k, v ?? true];
    }),
);

// 基线取固定 ref（重构前的手写版）；工作区同名文件已被生成版覆盖。
const REF = args.ref || PRE_REFACTOR_REF;
const OLD_LOADER = args["old-loader"] || `${REF}:${BASELINE_LOADER}`;
const OLD_UTILS = args["old-utils"] || `${REF}:${BASELINE_UTILS}`;
const NEW_LOADER = "dist/loader.js";
const NEW_UTILS = "dist/utils.js";

function mockEl() {
    const el = {
        style: {},
        dataset: {},
        childNodes: [],
        children: [],
        classList: { add() {}, remove() {}, contains: () => false },
        setAttribute() {},
        getAttribute: () => null,
        removeAttribute() {},
        appendChild() {},
        insertAdjacentHTML() {},
        insertBefore() {},
        remove() {},
        addEventListener() {},
        removeEventListener() {},
        querySelector: () => null,
        querySelectorAll: () => [],
        contains: () => false,
        focus() {},
        getBoundingClientRect: () => ({ x: 0, y: 0 }),
        textContent: "",
        innerHTML: "",
        innerText: "",
    };
    return el;
}

function makeContext() {
    const listeners = {};
    const sandbox = {
        console: { log() {}, error() {}, warn() {}, info() {}, debug() {}, trace() {} },
        document: {
            readyState: "complete",
            title: "",
            cookie: "",
            body: mockEl(),
            head: mockEl(),
            documentElement: mockEl(),
            createElement: () => mockEl(),
            createElementNS: () => mockEl(),
            createTextNode: () => mockEl(),
            getElementById: () => null,
            querySelector: () => null,
            querySelectorAll: () => [],
            addEventListener() {},
            removeEventListener() {},
        },
        location: { host: "localhost", hostname: "localhost", pathname: "/", search: "", href: "http://localhost/" },
        navigator: { userAgent: "Mozilla/5.0 (verify)" },
        URLSearchParams,
        setTimeout: (fn) => 0,
        clearTimeout: () => {},
        setInterval: () => 0,
        clearInterval: () => {},
        // 故意不触发回调：让 waitHook 系列停留在 pending，避免 CPU 空转
        requestAnimationFrame: () => 0,
        cancelAnimationFrame: () => {},
        WebSocket: class {},
        XMLHttpRequest: class {},
        localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
        crypto: { subtle: {} },
        TextDecoder,
        TextEncoder,
        fetch: async () => {
            throw new Error("no fetch");
        },
        addEventListener() {},
        BetterNemoVersion: "261006.1",
        __IS_PC__: false,
    };
    sandbox.window = sandbox;
    sandbox.self = sandbox;
    sandbox.globalThis = sandbox;
    vm.createContext(sandbox);
    return sandbox;
}

const PRISTINE_PROTO = (() => {
    const ctx = makeContext();
    return new Set(vm.runInContext("Object.getOwnPropertyNames(Object.prototype)", ctx));
})();

function describe(value) {
    if (value === null) return "null";
    if (typeof value === "function") return "function";
    return typeof value;
}

/** 支持 "ref:path"（读 git 对象）与普通路径 */
function readSource(spec) {
    const m = /^([^:]+):(.+)$/.exec(spec);
    if (m && !/^[A-Za-z]:\\/.test(spec)) {
        return execFileSync("git", ["show", spec], { encoding: "utf8", maxBuffer: 32 << 20 });
    }
    return fs.readFileSync(spec, "utf8");
}

function loadPair(ctx, loaderPath, utilsPath) {
    const errors = [];
    try {
        vm.runInContext(readSource(loaderPath), ctx, { filename: loaderPath, timeout: 5000 });
    } catch (e) {
        errors.push(`[loader] ${e.message}`);
    }
    try {
        vm.runInContext(readSource(utilsPath), ctx, { filename: utilsPath, timeout: 5000 });
    } catch (e) {
        errors.push(`[utils] ${e.message}`);
    }
    return errors;
}

const oldCtx = makeContext();
const newCtx = makeContext();
const oldErrors = loadPair(oldCtx, OLD_LOADER, OLD_UTILS);
const newErrors = loadPair(newCtx, NEW_LOADER, NEW_UTILS);

console.log("=== 加载期异常 ===");
console.log("旧:", oldErrors.length ? oldErrors : "无");
console.log("新:", newErrors.length ? newErrors : "无");

const oldKeys = new Set(Object.keys(oldCtx));
const newKeys = new Set(Object.keys(newCtx));
const onlyOld = [...oldKeys].filter((k) => !newKeys.has(k)).sort();
const onlyNew = [...newKeys].filter((k) => !oldKeys.has(k)).sort();

// 有意移除的旧全局（DroidNet 文件选择已改为原生实现的标准 showOpenFilePicker）
const REMOVED_GLOBALS = new Set(["selectFileFromDevice"]);
const unexpectedOnlyOld = onlyOld.filter((k) => !REMOVED_GLOBALS.has(k));

console.log("\n=== 全局键差异 ===");
console.log("仅旧有:", onlyOld);
if (unexpectedOnlyOld.length !== onlyOld.length) {
    console.log("有意移除:", onlyOld.filter((k) => REMOVED_GLOBALS.has(k)));
}
console.log("仅新有:", onlyNew);

const typeMismatch = [...oldKeys]
    .filter((k) => newKeys.has(k) && describe(oldCtx[k]) !== describe(newCtx[k]))
    .map((k) => `${k}: ${describe(oldCtx[k])} -> ${describe(newCtx[k])}`);
console.log("同名但类型不同:", typeMismatch.length ? typeMismatch : "无");

const oldProto = Object.getOwnPropertyNames(Object.getPrototypeOf(oldCtx.document)).length;
const protoDelta = (ctx) => {
    const names = vm.runInContext("Object.getOwnPropertyNames(Object.prototype)", ctx);
    return names.filter((n) => !PRISTINE_PROTO.has(n)).sort();
};
const oldHooks = protoDelta(oldCtx);
const newHooks = protoDelta(newCtx);
console.log("\n=== Object.prototype 钩子 ===");
console.log("旧数量:", oldHooks.length, " 新数量:", newHooks.length, " 一致:", JSON.stringify(oldHooks) === JSON.stringify(newHooks));

const bridgeShape = (ctx) => {
    const b = ctx.BN_CUEL_BRIDGE;
    if (!b) return null;
    return Object.keys(b).sort().map((k) => `${k}:${describe(b[k])}`);
};
console.log("\n=== BN_CUEL_BRIDGE 形状 ===");
console.log("旧:", bridgeShape(oldCtx));
console.log("新:", bridgeShape(newCtx));

// 真实 API 调用：regBlocks
const blockProbe = (ctx) => {
    ctx.Blockly = { Blocks: {}, Msg: {}, theme: { disabled_color: { fill: "#000" } }, events: {} };
    try {
        ctx.regBlocks([{ type: "probe_block", message0: "probe", args0: [] }]);
        return Object.keys(ctx.Blockly.Blocks).sort();
    } catch (e) {
        return `ERROR: ${e.message}`;
    }
};
console.log("\n=== regBlocks 行为 ===");
console.log("旧:", blockProbe(oldCtx));
console.log("新:", blockProbe(newCtx));

const ok =
    oldErrors.length === 0 &&
    newErrors.length === 0 &&
    // 只要求「旧有而新无」为空：新层把原先的脚本内词法全局（utils API、DroidNet 等）
    // 显式挂到 window 上，属于纯增量，不会破坏任何既有调用。
    unexpectedOnlyOld.length === 0 &&
    typeMismatch.length === 0 &&
    JSON.stringify(oldHooks) === JSON.stringify(newHooks) &&
    JSON.stringify(bridgeShape(oldCtx)) === JSON.stringify(bridgeShape(newCtx)) &&
    JSON.stringify(blockProbe(oldCtx)) === JSON.stringify(blockProbe(newCtx));

if (onlyNew.length) {
    console.log("\n注：新增的全局（原为脚本内词法绑定，现显式挂 window，属增量）:");
    console.log("  " + onlyNew.join(", "));
}

console.log("\n" + (ok ? "✅ BN 层等价校验通过" : "❌ BN 层存在差异，请检查上方输出"));
process.exit(ok ? 0 : 1);
