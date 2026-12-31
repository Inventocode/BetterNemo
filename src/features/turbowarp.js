// TurboWarp 扩展翻译层
//
// 把 TurboWarp / Scratch 自定义扩展（Scratch.extensions.register(...)）在隔离的
// Scratch 兼容壳里执行一次，读取 getInfo()，翻译成与 CUE 扩展同构的描述对象，
// 再交给 installExt 走统一的注册 / 积木盒 / 事件 / 编译器注入链路。
//
// 能力映射：
//   - COMMAND / REPORTER / BOOLEAN 方法积木；STRING / NUMBER / BOOLEAN / 颜色 / 角度等参数
//   - 静态与动态菜单 → field_dropdown（CUE 没有「可接报告积木的下拉输入」）
//   - HAT / EVENT → CUE 事件：EVENT 与 isEdgeActivated:false 的 HAT 由 startHats 触发；
//     边缘触发 HAT 由帧轮询驱动（带参数的帽子只能按默认值求值）
//   - branchCount → 语句槽 SUBSTACK/SUBSTACK2…，经 util.startBranch 调用
//   - Scratch.Cast / Scratch.translate / Scratch.vm 最小兼容壳
//
// 限制：依赖 Scratch 虚拟机内部状态（角色、画笔、渲染器等）的积木无法在编程猫宿主里
// 真正执行；兼容壳用宽松 stub 保证安装不崩，运行时错误由宿主统一捕获。
//
// 安装后的扩展把**原始 TurboWarp 源码**写入 `_sourceCode`，作品存档与商店缓存只保存
// 原始源码，每次安装（含打开作品）再由本模块重新翻译。

import { SCRIPT_NAME } from "../core/env.js";
import { error, log } from "../core/utils.js";
import { exts, heart } from "../core/store.js";

const DEFAULT_COLOR = "#4C97FF";
const DEFAULT_ICON =
    "https://creation.codemao.cn/coconut/web/1.22.0-0/static/media/tab.906ad81b.svg";

const BLOCK_TYPE = {
    COMMAND: "command",
    REPORTER: "reporter",
    BOOLEAN: "Boolean",
    HAT: "hat",
    EVENT: "event",
    DATA: "data",
    BUTTON: "button",
    LABEL: "label",
    NOTE: "note",
    LOOP: "loop",
};

const ARGUMENT_TYPE = {
    STRING: "string",
    NUMBER: "number",
    BOOLEAN: "Boolean",
    COLOR: "color",
    ANGLE: "angle",
    MATRIX: "matrix",
    NOTE: "note",
    IMAGE: "image",
    COSTUME: "costume",
    SOUND: "sound",
};

const TARGET_TYPE = {
    SPRITE: "sprite",
    STAGE: "stage",
};

// ---------- 通用小工具 ----------

function normalizeColor(color) {
    if (typeof color !== "string") return null;
    let s = color.trim();
    if (/^#[0-9a-fA-F]{3}$/.test(s)) {
        s = "#" + s.slice(1).split("").map(c => c + c).join("");
    }
    if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toUpperCase();
    return null;
}

function sanitizeIdent(raw, fallback = "x") {
    let s = String(raw ?? "").replace(/[^A-Za-z0-9_]/g, "_");
    if (!s) s = fallback;
    if (/^[0-9]/.test(s)) s = "_" + s;
    return s;
}

function uniqueName(name, used) {
    let candidate = name;
    let n = 2;
    while (used.has(candidate)) candidate = `${name}_${n++}`;
    used.add(candidate);
    return candidate;
}

/** 未知成员自动降级为可调用、可继续取属性的空壳，避免安装期因宿主 API 缺失直接失败 */
function makeLooseStub() {
    let stub;
    const target = function () {};
    stub = new Proxy(target, {
        get(t, prop) {
            if (prop === "then") return undefined;
            if (prop === "toJSON") return () => undefined;
            if (prop === "toString") return () => "";
            if (prop === "valueOf") return () => 0;
            if (prop === Symbol.toPrimitive) return hint => (hint === "string" ? "" : 0);
            if (prop === Symbol.iterator) return function* () {};
            if (prop === Symbol.asyncIterator) return undefined;
            if (prop === "length") return 0;
            if (prop === "prototype") return t.prototype;
            return stub;
        },
        apply() {
            return stub;
        },
        construct() {
            return stub;
        },
        has() {
            return false;
        },
    });
    return stub;
}

function withLooseFallback(target) {
    const fallback = makeLooseStub();
    return new Proxy(target, {
        get(t, prop, receiver) {
            if (prop in t) return Reflect.get(t, prop, receiver);
            if (typeof prop === "symbol") return undefined;
            return fallback;
        },
    });
}

function argTypeOf(argDef) {
    const raw = argDef && argDef.type !== undefined ? argDef.type : ARGUMENT_TYPE.STRING;
    return String(raw).toLowerCase();
}

function checkOf(argDef) {
    const t = argTypeOf(argDef);
    if (t === "boolean") return "Boolean";
    if (t === "number" || t === "angle") return "Number";
    return "String";
}

function defaultArgValue(argDef) {
    if (!argDef || typeof argDef !== "object") return "";
    const t = argTypeOf(argDef);
    const hasDefault = argDef.defaultValue !== undefined && argDef.defaultValue !== null;
    if (t === "boolean") {
        if (!hasDefault) return false;
        return !(
            argDef.defaultValue === false ||
            argDef.defaultValue === 0 ||
            argDef.defaultValue === "" ||
            argDef.defaultValue === "0" ||
            argDef.defaultValue === "false"
        );
    }
    if (t === "number" || t === "angle") {
        if (hasDefault && Number.isFinite(Number(argDef.defaultValue))) return Number(argDef.defaultValue);
        return t === "angle" ? 90 : 0;
    }
    if (t === "color") return hasDefault ? String(argDef.defaultValue) : "#000000";
    return hasDefault ? String(argDef.defaultValue) : "";
}

// ---------- Scratch 兼容壳 ----------

function createScratchBridge() {
    const listeners = new Map();
    const translations = new Map();
    let startHatsHandler = null;

    const addListener = (event, cb, once = false) => {
        if (typeof cb !== "function") return;
        if (!listeners.has(event)) listeners.set(event, []);
        listeners.get(event).push({ cb, once });
    };
    const removeListener = (event, cb) => {
        const list = listeners.get(event);
        if (!list) return;
        const index = list.findIndex(item => item.cb === cb);
        if (index !== -1) list.splice(index, 1);
    };
    const dispatch = (event, ...args) => {
        const list = listeners.get(event);
        if (!list) return;
        for (const item of [...list]) {
            if (item.once) removeListener(event, item.cb);
            try {
                item.cb(...args);
            } catch (e) {
                error(`TurboWarp 运行时事件 ${event} 回调出错`, e);
            }
        }
    };

    const emitter = {
        on(event, cb) {
            addListener(event, cb, false);
        },
        addListener(event, cb) {
            addListener(event, cb, false);
        },
        off(event, cb) {
            removeListener(event, cb);
        },
        removeListener(event, cb) {
            removeListener(event, cb);
        },
        once(event, cb) {
            addListener(event, cb, true);
        },
        emit(event, ...args) {
            dispatch(event, ...args);
        },
    };

    const canvas = withLooseFallback({
        width: 480,
        height: 360,
        getBoundingClientRect() {
            return { left: 0, top: 0, width: 480, height: 360, right: 480, bottom: 360 };
        },
        addEventListener() {},
        removeEventListener() {},
        requestPointerLock() {},
        exitPointerLock() {},
    });
    const renderer = withLooseFallback({
        canvas,
        requestRedraw() {},
        draw() {},
    });
    const mouse = withLooseFallback({
        _scratchX: 0,
        _scratchY: 0,
        _clientX: 0,
        _clientY: 0,
        getScratchX: () => 0,
        getScratchY: () => 0,
        getIsDown: () => false,
    });
    const keyboard = withLooseFallback({ getKeyIsDown: () => false });
    const clock = withLooseFallback({
        projectTimer: () => 0,
        projectTimerWithTimestamp: () => 0,
        resetProjectTimer() {},
    });
    const ioDevices = withLooseFallback({
        mouse,
        keyboard,
        clock,
        video: makeLooseStub(),
    });
    const extensionManager = {
        isExtensionLoaded: () => false,
        getExtensionIdForOpcode: () => null,
    };

    const runtime = withLooseFallback({
        ...emitter,
        targets: [],
        startHats(opcode, fields) {
            if (typeof startHatsHandler === "function") return startHatsHandler(opcode, fields);
        },
        getEditingTarget: () => null,
        getTargetForStage: () => null,
        getSpriteTargetByName: () => null,
        getAllTargets: () => [],
        requestRedraw() {},
        stopAll() {},
        extensionManager,
        renderer,
        ioDevices,
        audioEngine: makeLooseStub(),
    });
    const vm = withLooseFallback({
        ...emitter,
        runtime,
        editingTarget: null,
    });

    const Cast = {
        toNumber(value) {
            const n = Number(value);
            return Number.isNaN(n) ? 0 : n;
        },
        toString(value) {
            return String(value);
        },
        toBoolean(value) {
            return !(
                value === false ||
                value === 0 ||
                value === "" ||
                value === "0" ||
                value === "false" ||
                value === null ||
                value === undefined
            );
        },
        compare(a, b) {
            const na = Number(a);
            const nb = Number(b);
            if (a !== "" && b !== "" && !Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
            const sa = String(a).toLowerCase();
            const sb = String(b).toLowerCase();
            return sa < sb ? -1 : sa > sb ? 1 : 0;
        },
    };

    const translate = (msg, vars) => {
        if (msg && typeof msg === "object") msg = msg.default ?? msg.id ?? "";
        const key = String(msg ?? "");
        let out;
        for (const locale of ["zh-cn", "zh"]) {
            const dict = translations.get(locale);
            if (!dict) continue;
            const val = dict[key] ?? dict["_" + key];
            if (typeof val === "string") {
                out = val;
                break;
            }
        }
        if (out === undefined) out = key;
        if (vars && typeof vars === "object") {
            out = out.replace(/\{([A-Za-z0-9_]+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
        }
        return out;
    };
    translate.setup = dict => {
        if (!dict || typeof dict !== "object") return;
        for (const locale of Object.keys(dict)) {
            const entries = dict[locale];
            if (!entries || typeof entries !== "object") continue;
            const merged = translations.get(locale) || {};
            Object.assign(merged, entries);
            translations.set(locale, merged);
        }
    };

    const canFetch = url => typeof url === "string" && /^https?:\/\//i.test(url);
    const Scratch = {
        ArgumentType: { ...ARGUMENT_TYPE },
        BlockType: { ...BLOCK_TYPE },
        TargetType: { ...TARGET_TYPE },
        Cast,
        extensions: {
            unsandboxed: true,
            register() {},
        },
        vm,
        renderer,
        translate,
        canFetch,
        fetch(url, options) {
            if (!canFetch(url)) return Promise.reject(new Error("Fetch is not allowed"));
            return fetch(url, options);
        },
        canOpen: canFetch,
        open(url) {
            const openFn = typeof globalThis !== "undefined" ? globalThis.open : undefined;
            if (typeof openFn === "function") openFn(url);
        },
    };

    return {
        Scratch,
        setStartHatsHandler(fn) {
            startHatsHandler = fn;
        },
        hasListeners() {
            return listeners.size > 0;
        },
        dispatch(event, payload) {
            dispatch(event, payload);
        },
    };
}

// ---------- 源码识别 ----------

/**
 * 判断一段源码是否是 TurboWarp / Scratch 自定义扩展。
 * CUE 扩展以 `exports.extension = ...` 为标志，优先按 CUE 处理。
 * @param {string} code
 * @returns {boolean}
 */
export function isTurboWarpSource(code) {
    if (typeof code !== "string") return false;
    if (/exports\s*\.\s*extension\s*=/.test(code)) return false;
    if (/\bScratch\s*\.\s*extensions\s*\.\s*register\b/.test(code)) return true;
    return /\bScratch\s*\./.test(code) && /getInfo\s*\(/.test(code) && /BlockType|ArgumentType/.test(code);
}

// ---------- 翻译实现 ----------

function stripArgTokens(text, pairs) {
    const names = new Set(pairs.map(p => p.twName));
    return text
        .replace(/\[([^\]]+)\]/g, (m, name) => (names.has(name) ? "" : m))
        .replace(/\s+/g, " ")
        .trim();
}

async function resolveMenuOptions(menuRef, menus, instance) {
    try {
        let menuDef = menuRef;
        if (typeof menuRef === "string") {
            menuDef = Object.prototype.hasOwnProperty.call(menus, menuRef) ? menus[menuRef] : [];
        }
        let items = Array.isArray(menuDef)
            ? menuDef
            : menuDef && typeof menuDef === "object"
              ? menuDef.items
              : undefined;

        if (typeof items === "string") {
            const fn = instance ? instance[items] : undefined;
            items = typeof fn === "function" ? await fn.call(instance) : [];
        } else if (typeof items === "function") {
            items = await items.call(instance);
        }
        if (items && typeof items.then === "function") items = await items;
        if (!Array.isArray(items)) items = [];

        const options = [];
        for (const item of items) {
            if (item === null || item === undefined) continue;
            if (typeof item === "object") {
                const value = item.value !== undefined ? String(item.value) : String(item.text ?? "");
                const text = String(item.text ?? item.value ?? "");
                options.push([text, value]);
            } else {
                const s = String(item);
                options.push([s, s]);
            }
        }
        return options.length ? options : [["-", ""]];
    } catch (e) {
        error("TurboWarp 菜单解析失败", menuRef, e);
        return [["-", ""]];
    }
}

function isProjectRunning() {
    const status = heart && heart.runtime_data ? heart.runtime_data.run_status : undefined;
    if (status === undefined) return true;
    return status === 0;
}

function startTicker({ isAlive, onFrame }) {
    let stopped = false;
    const schedule = () => {
        if (stopped) return;
        if (typeof requestAnimationFrame === "function") {
            requestAnimationFrame(tick);
        } else {
            const timer = setTimeout(tick, 50);
            if (timer && typeof timer.unref === "function") timer.unref();
        }
    };
    const tick = () => {
        if (stopped) return;
        try {
            if (!isAlive()) {
                stopped = true;
                return;
            }
            if (isProjectRunning()) onFrame();
        } catch (e) {
            error("TurboWarp 运行循环出错", e);
        }
        schedule();
    };
    schedule();
}

/**
 * 翻译 TurboWarp 扩展源码为 CUE 扩展描述。
 * @param {string} code TurboWarp 扩展 JS 源码
 * @param {{ fileName?: string }} [options]
 * @returns {Promise<Record<string, any>>} 与 exports.extension 同构的对象
 */
export async function translateTurboWarp(code, options = {}) {
    const fileName = String(options.fileName || "extension.js").replace(/[\\/:*?"<>|]/g, "_");
    const bridge = createScratchBridge();
    const { Scratch } = bridge;
    let instance = null;
    Scratch.extensions.register = ext => {
        instance = ext;
    };

    try {
        const runner = new Function(
            "Scratch",
            `${code}\n//# sourceURL=${SCRIPT_NAME}/turbowarp/${fileName}.js`,
        );
        runner(Scratch);
    } catch (e) {
        const err = new Error(`TurboWarp 扩展执行失败：${e && e.message ? e.message : e}`);
        err.cause = e;
        throw err;
    }
    if (!instance) throw new Error("TurboWarp 扩展未调用 Scratch.extensions.register(...)");

    let info;
    try {
        info = typeof instance.getInfo === "function" ? instance.getInfo() : null;
        if (info && typeof info.then === "function") info = await info;
    } catch (e) {
        const err = new Error(`TurboWarp 扩展 getInfo() 执行失败：${e && e.message ? e.message : e}`);
        err.cause = e;
        throw err;
    }
    if (!info || typeof info !== "object") {
        throw new Error("TurboWarp 扩展 getInfo() 未返回有效对象");
    }

    return buildCueExtension({ instance, info, bridge });
}

async function buildCueExtension({ instance, info, bridge }) {
    const rawId = String(info.id ?? "turbowarp");
    const extType = "TW_" + sanitizeIdent(rawId, "ext").slice(0, 48);
    const colorHex = normalizeColor(info.color1) || DEFAULT_COLOR;
    const iconUrl =
        typeof info.menuIconURI === "string" && info.menuIconURI
            ? info.menuIconURI
            : typeof info.blockIconURI === "string" && info.blockIconURI
              ? info.blockIconURI
              : DEFAULT_ICON;
    const title = String(info.name ?? info.id ?? "TurboWarp 扩展");
    const blockList = Array.isArray(info.blocks) ? info.blocks : [];
    const menus = info.menus && typeof info.menus === "object" ? info.menus : {};

    const methods = [];
    const events = [];
    const toolbox = [];
    const usedNames = new Set();
    /** @type {Array<{ eventType: string, block: any, opcode: string, pairs: any[] }>} */
    const hats = [];
    const hatByOpcode = new Map();

    const emitEvent = (eventType, params) => {
        try {
            const runtimeManager = heart && heart.runtime_manager;
            if (!runtimeManager || typeof runtimeManager.send_action !== "function") return;
            runtimeManager.send_action({
                id: `ext_${extType}_${eventType}`,
                namespace: "",
                parameters: params || {},
            });
        } catch (e) {
            error("TurboWarp 事件触发失败", eventType, e);
        }
    };

    const getBlockFn = (block, opcode) => {
        const target = instance || {};
        if (typeof block.func === "function") return block.func;
        const name = typeof block.func === "string" ? block.func : opcode;
        const fn = target[name];
        return typeof fn === "function" ? fn : null;
    };

    const makeTwUtils = (cueUtils, branches = []) => {
        const target =
            cueUtils && cueUtils.actor !== undefined && cueUtils.actor !== null
                ? cueUtils.actor
                : makeLooseStub();
        return {
            target,
            thread: null,
            stackFrame: null,
            startHats: (opcode, fields) => triggerHats(opcode, fields),
            startBranch: (branchNum = 1) => {
                const num = Number(branchNum);
                const index = Number.isFinite(num) && num >= 1 ? num - 1 : 0;
                const cb = branches[index] || branches[0];
                if (typeof cb === "function") return cb();
            },
        };
    };

    const buildArgs = (pairs, source) => {
        const args = {};
        const src = source && typeof source === "object" ? source : {};
        for (const pair of pairs) {
            let value = src[pair.cueName];
            if (value === undefined && pair.cueName !== pair.twName) value = src[pair.twName];
            if (value === undefined || value === null) value = pair.defaultValue;
            args[pair.twName] = value;
        }
        return args;
    };

    const toEventParams = (handler, args) => {
        const params = {};
        for (const pair of handler.pairs) params[pair.cueName] = args[pair.twName];
        return params;
    };

    const invokeBlock = (handler, args, cueUtils, branches) => {
        const fn = getBlockFn(handler.block, handler.opcode);
        if (typeof fn !== "function") {
            throw new Error(`TurboWarp 扩展「${title}」缺少积木函数：${handler.opcode}`);
        }
        return fn.call(instance, args, makeTwUtils(cueUtils, branches));
    };

    const evaluateHat = (handler, fields, forkEvent) => {
        const args = buildArgs(handler.pairs, fields || {});
        if (forkEvent) {
            emitEvent(handler.eventType, toEventParams(handler, args));
            return;
        }
        const fn = getBlockFn(handler.block, handler.opcode);
        if (typeof fn !== "function") {
            // EVENT 类积木没有可执行函数，按事件直接触发
            emitEvent(handler.eventType, toEventParams(handler, args));
            return;
        }
        let result;
        try {
            result = fn.call(instance, args, makeTwUtils(null, []));
        } catch (e) {
            error(`TurboWarp 帽子积木 ${handler.opcode} 执行失败`, e);
            return;
        }
        const done = ok => {
            if (ok) emitEvent(handler.eventType, toEventParams(handler, args));
        };
        if (result && typeof result.then === "function") {
            result.then(done).catch(e => error(`TurboWarp 帽子积木 ${handler.opcode} 执行失败`, e));
        } else {
            done(result);
        }
    };

    function triggerHats(fullOpcode, fields) {
        if (typeof fullOpcode !== "string") return;
        let handler = hatByOpcode.get(fullOpcode);
        if (!handler) {
            const prefix = rawId + "_";
            if (fullOpcode.startsWith(prefix)) {
                handler = hatByOpcode.get(fullOpcode.slice(prefix.length));
            }
        }
        if (!handler) {
            log("TurboWarp startHats 未匹配到已翻译的帽子积木:", fullOpcode);
            return;
        }
        evaluateHat(handler, fields, handler.kind === "event");
    }

    bridge.setStartHatsHandler((opcode, fields) => triggerHats(opcode, fields));

    const buildArgPairs = async block => {
        const rawArgs =
            block.arguments && typeof block.arguments === "object" ? block.arguments : {};
        const pairs = [];
        const cueUsed = new Set();
        for (const twName of Object.keys(rawArgs)) {
            const argDef = rawArgs[twName] || {};
            const cueName = uniqueName(sanitizeIdent(twName, "arg"), cueUsed);
            let spec;
            let defaultValue;
            if (argDef.menu !== undefined) {
                const options = await resolveMenuOptions(argDef.menu, menus, instance);
                defaultValue = pickMenuDefault(argDef, options);
                spec = {
                    type: "field_dropdown",
                    name: cueName,
                    value: defaultValue,
                    options,
                };
            } else {
                spec = makeInputSpec(cueName, argDef);
                defaultValue = spec.value !== undefined ? spec.value : defaultArgValue(argDef);
            }
            pairs.push({ twName, cueName, argDef, spec, defaultValue });
        }
        return pairs;
    };

    const resolveBlockText = async (block, pairs) => {
        let text = block.text;
        if (typeof text === "function") {
            const defaults = {};
            for (const p of pairs) defaults[p.twName] = p.defaultValue;
            try {
                text = await text.call(instance, defaults);
            } catch (e) {
                text = "";
            }
        } else if (text && typeof text.then === "function") {
            text = await text;
        }
        return String(text ?? "");
    };

    const parseMessage = (rawText, pairs) => {
        const pairByTw = new Map(pairs.map(p => [p.twName, p]));
        const usedTw = new Set();
        const ordered = [];
        const args0 = [];
        let message0 = "";
        let i = 0;
        while (i < rawText.length) {
            if (rawText[i] === "[") {
                const close = rawText.indexOf("]", i + 1);
                if (close > i + 1) {
                    const name = rawText.slice(i + 1, close);
                    const pair = pairByTw.get(name);
                    if (pair && !usedTw.has(name)) {
                        usedTw.add(name);
                        ordered.push(pair);
                        args0.push(pair.spec);
                        message0 += "%" + args0.length;
                        i = close + 1;
                        continue;
                    }
                }
            }
            message0 += rawText[i++];
        }
        // 未出现在 text 里的参数补到末尾，保证运行时仍能读到
        for (const pair of pairs) {
            if (usedTw.has(pair.twName)) continue;
            usedTw.add(pair.twName);
            ordered.push(pair);
            args0.push(pair.spec);
            message0 += (message0 === "" || message0.endsWith(" ") ? "" : " ") + "%" + args0.length;
        }
        return { message0, args0, ordered };
    };

    for (let index = 0; index < blockList.length; index++) {
        const block = blockList[index];
        if (typeof block === "string") {
            if (/^-{3,}$/.test(block.trim())) {
                toolbox.push({ type: "label", text: "————————" });
            }
            continue;
        }
        if (!block || typeof block !== "object") continue;
        const kind = normalizeBlockKind(block.blockType);
        if (kind === "button") continue;
        if (kind === "label") {
            const text = String(block.text ?? "").trim();
            if (text) toolbox.push({ type: "label", text });
            continue;
        }

        const opcode = String(block.opcode ?? `block_${index}`);
        const name = uniqueName(sanitizeIdent(opcode, "block"), usedNames);
        const pairs = await buildArgPairs(block);
        const rawText = await resolveBlockText(block, pairs);

        if (kind === "hat" || kind === "event") {
            const eventText = stripArgTokens(rawText, pairs) || opcode;
            const paramDefs = pairs.map(p => ({
                type: p.cueName,
                text: p.cueName,
                check: checkOf(p.argDef),
            }));
            events.push({
                type: name,
                text: eventText,
                icon: iconUrl,
                color: colorHex,
                params: paramDefs,
            });
            const handler = {
                kind,
                eventType: name,
                block,
                opcode,
                pairs,
                isEdge: kind === "hat" && block.isEdgeActivated !== false,
                wasTrue: false,
                busy: false,
                loggedError: false,
            };
            hats.push(handler);
            hatByOpcode.set(opcode, handler);
            hatByOpcode.set(`${rawId}_${opcode}`, handler);
            hatByOpcode.set(`${extType}_${name}`, handler);
            if (!block.hideFromPalette) toolbox.push({ type: "event", block: name });
            continue;
        }

        let { message0, args0 } = parseMessage(rawText, pairs);
        const branchNames = [];
        const branchCount = Number(block.branchCount);
        if (Number.isFinite(branchCount) && branchCount > 0) {
            for (let b = 0; b < Math.floor(branchCount); b++) {
                const slotName = b === 0 ? "SUBSTACK" : `SUBSTACK${b + 1}`;
                branchNames.push(slotName);
                const placeholder = `%${args0.length + 1}`;
                args0.push({ type: "input_statement", name: slotName });
                message0 += (message0 === "" || message0.endsWith(" ") ? "" : " ") + placeholder;
            }
        }

        const handler = { block, opcode, pairs };
        const method = {
            type: name,
            message0: message0 || " ",
            args0,
            inputsInline: true,
            function(params, cueUtils) {
                const args = buildArgs(pairs, params);
                const branches = branchNames.map(slot => (params ? params[slot] : undefined));
                return invokeBlock(handler, args, cueUtils, branches);
            },
        };
        if (kind === "boolean") {
            method.output = "Boolean";
        } else if (kind === "reporter") {
            method.output = ["String", "Number", "Boolean"];
        }
        methods.push(method);
        if (!block.hideFromPalette) toolbox.push({ type: "method", block: name });
    }

    const evaluateEdgeHats = () => {
        for (const handler of hats) {
            if (!handler.isEdge || handler.busy) continue;
            const fn = getBlockFn(handler.block, handler.opcode);
            if (typeof fn !== "function") continue;
            const args = buildArgs(handler.pairs, {});
            let result;
            try {
                result = fn.call(instance, args, makeTwUtils(null, []));
            } catch (e) {
                if (!handler.loggedError) {
                    handler.loggedError = true;
                    error(`TurboWarp 帽子积木 ${handler.opcode} 轮询失败`, e);
                }
                continue;
            }
            if (result && typeof result.then === "function") {
                handler.busy = true;
                result
                    .then(ok => finishEdgeHat(handler, args, ok))
                    .catch(e => error(`TurboWarp 帽子积木 ${handler.opcode} 轮询失败`, e))
                    .finally(() => {
                        handler.busy = false;
                    });
            } else {
                finishEdgeHat(handler, args, result);
            }
        }
    };

    const finishEdgeHat = (handler, args, ok) => {
        const truthy = !!ok;
        if (truthy && !handler.wasTrue) {
            emitEvent(handler.eventType, toEventParams(handler, args));
        }
        handler.wasTrue = truthy;
    };

    const ext = {
        type: extType,
        title,
        icon: iconUrl,
        color: colorHex,
        methods,
        events,
        toolbox,
        // 标记来源：积木盒对 TW 扩展不使用图标，改用文字
        _turbowarp: true,
    };

    const hasEdgeHats = hats.some(h => h.isEdge);
    if (hasEdgeHats || bridge.hasListeners()) {
        startTicker({
            isAlive: () => exts[extType] === ext,
            onFrame: () => {
                bridge.dispatch("BEFORE_EXECUTE", {});
                evaluateEdgeHats();
            },
        });
    }

    return ext;
}

function makeInputSpec(cueName, argDef) {
    const t = argTypeOf(argDef);
    if (t === "boolean") {
        const spec = { type: "input_value", name: cueName, check: "Boolean" };
        if (argDef.defaultValue !== undefined && argDef.defaultValue !== null) {
            spec.value = defaultArgValue(argDef);
        }
        return spec;
    }
    if (t === "number" || t === "angle") {
        const value = defaultArgValue(argDef);
        return { type: "input_value", name: cueName, value, check: "Number" };
    }
    const value = defaultArgValue(argDef);
    return { type: "input_value", name: cueName, value, check: "String" };
}

function pickMenuDefault(argDef, options) {
    const first = options.length ? options[0][1] : "";
    if (!argDef || argDef.defaultValue === undefined || argDef.defaultValue === null) return first;
    const dv = String(argDef.defaultValue);
    if (options.some(o => o[1] === dv)) return dv;
    const byText = options.find(o => o[0] === dv);
    return byText ? byText[1] : first;
}

function normalizeBlockKind(blockType) {
    const raw = String(blockType ?? "").toLowerCase();
    switch (raw) {
        case "reporter":
            return "reporter";
        case "boolean":
            return "boolean";
        case "hat":
            return "hat";
        case "event":
            return "event";
        case "label":
            return "label";
        case "button":
            return "button";
        default:
            // COMMAND / LOOP / DATA / 未指定都按堆叠积木处理
            return "command";
    }
}
