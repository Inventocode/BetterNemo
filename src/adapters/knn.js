// KN Next（knn.pickcat.dao3.fun，站点标题 KN NEXT）适配器。
//
// 与旧 KittenN（kn.codemao.cn）的区别：
//   - 没有 webpack（Vite + Rolldown ESM 分块），无法通过 webpack require 取 heart；
//   - 积木编辑器是 Blink（window.Blockly = Blink，API 与旧 KN 的 Blockly 基本一致）；
//   - heart 不再全局单例：每次运行由 kn-catalog 的 nz() 经 import("./kn-stage-shared") 里的
//     new_heart() 新建；registry 是类实例（register/register_action_type/get），
//     runtime_manager 直接挂在 rm 上（没有 run_mgr）。
//
// 接入方式：
//   1) 通过资源时间线 / 入口源码里的 __vite__mapDeps 找到 kn-stage-shared-*.js 并 import 同一 URL
//      （ESM 同 URL 共享模块实例），用它的 new_heart() 造一个探测实例拿到 registry / RuntimeManager 原型；
//   2) 给 Registry.prototype.register / register_action_type 打补丁：每当宿主创建 registry 并注册积木时，
//      把 CUELoader 的扩展积木 domain function / 事件 responder 一并注入；
//   3) 给 RuntimeManager 原型方法打补丁，拿到真正运行时的 rm（暴露给 facade heart 的 runtime_manager / runtime_data）；
//   4) 作品数据通过 document.extensions.cueloader 持久化：fetch 拦截保存请求时写入并重算 contentHash，
//      打开作品时从响应里提取并安装扩展。

import { Adapter, clickFirstSelector } from "./base.js";
import { exts, heart, setHeart, isTurboWarpExt } from "../core/store.js";
import { log, error, getWorkspace } from "../core/utils.js";
import { ensureStyles } from "../ui/styles.js";

/** 作品 document.extensions 下的扩展数据键（未知 owner 会被宿主当作可保留的警告数据） */
const CUE_EXT_KEY = "cueloader";
/** 打开作品时等待扩展安装完成的最长时间（毫秒），避免阻塞宿主加载过久 */
const INSTALL_WAIT_MS = 3000;

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// ---------- heart 运行时捕获 ----------

let heartReadyPromise = null;
let originalRegister = null;
let originalRegisterActionType = null;
let dummyHeart = null;
let dummyRegistry = null;
let dummyRuntimeManager = null;
let dummyEventBus = null;
let latestRegistry = null;
let latestRuntimeManager = null;
let latestRuntimeData = null;

/** 待注入到每个宿主 registry 的扩展积木与事件 */
const pendingDomains = new Map(); // blockType -> domain function
const pendingActions = new Map(); // action id -> trigger function
/** 每个 registry 实例已注入的内容，避免重复注册 */
const registryStates = new WeakMap();

function defineHidden(obj, key, value) {
    try {
        Object.defineProperty(obj, key, { value, writable: true, configurable: true });
    } catch (e) {}
}

function installLegacyBlinkExtensions() {
    // KN Next 的 Blink 已经不再注册旧版 text / multiline_text 积木用到的 text_quotes 扩展，
    // 但旧式积木 XML（旧存档 / 旧式影子块 <shadow type="text">）仍会触发它，
    // 缺失时会直接抛 "Error when applying extension \"text_quotes\": extension not found."
    try {
        const extensions = window.Blockly?.extensions;
        if (!extensions || typeof extensions.register !== "function") return;
        if (extensions.extensions && extensions.extensions.text_quotes) return;
        extensions.register("text_quotes", function () {});
    } catch (e) {}
}

/** 在页面资源 / 入口 chunk 源码里找 Vite 分块 URL（不依赖写死的 hash） */
function findLoadedChunkUrl(prefix) {
    const re = new RegExp(`/assets/${prefix}-[A-Za-z0-9_-]+\\.js`);
    const candidates = [];
    try {
        for (const entry of performance.getEntriesByType("resource")) candidates.push(entry.name);
    } catch (e) {}
    try {
        for (const el of document.querySelectorAll("script[src],link[href]")) {
            const url = el.src || el.href || "";
            if (url) candidates.push(url);
        }
    } catch (e) {}
    for (const url of candidates) {
        const test = new RegExp(`/assets/${prefix}-[A-Za-z0-9_-]+\\.js(?:[?#]|$)`);
        if (test.test(url)) return url.split(/[?#]/)[0];
    }
    return "";
}

const sourceTextCache = new Map();

async function fetchSourceText(url) {
    if (sourceTextCache.has(url)) return sourceTextCache.get(url);
    const promise = (async () => {
        try {
            const res = await window.fetch(url);
            if (!res.ok) return "";
            return await res.text();
        } catch (e) {
            return "";
        }
    })();
    sourceTextCache.set(url, promise);
    return promise;
}

async function discoverChunkUrl(prefix) {
    const direct = findLoadedChunkUrl(prefix);
    if (direct) return direct;
    const re = new RegExp(`/assets/${prefix}-[A-Za-z0-9_-]+\\.js`);
    // 从入口 / 主包源码里的 __vite__mapDeps 找（index 或 kn-main 都列出了动态 chunk）
    const sources = [];
    try {
        for (const entry of performance.getEntriesByType("resource")) {
            if (/\/assets\/(?:index|kn-main|kn-catalog|EditorApp)-[A-Za-z0-9_-]+\.js(?:[?#]|$)/.test(entry.name)) sources.push(entry.name);
        }
    } catch (e) {}
    try {
        for (const el of document.querySelectorAll('script[type="module"][src]')) sources.push(el.src);
    } catch (e) {}
    for (const src of sources) {
        const text = await fetchSourceText(src);
        if (!text) continue;
        const match = text.match(re);
        if (match) return new URL(match[0], location.origin).href;
    }
    // 兜底：直接取页面 HTML，拿入口 chunk 再找
    const html = await fetchSourceText(location.origin + "/");
    const entry = html && html.match(/\/assets\/index-[A-Za-z0-9_-]+\.js/);
    if (entry) {
        const text = await fetchSourceText(new URL(entry[0], location.origin).href);
        const match = text && text.match(re);
        if (match) return new URL(match[0], location.origin).href;
    }
    return "";
}

async function waitForChunkUrl(prefix, timeout = 20000) {
    const started = Date.now();
    let nextDiscover = 0;
    while (Date.now() - started < timeout) {
        if (Date.now() >= nextDiscover) {
            nextDiscover = Date.now() + 400;
            const direct = findLoadedChunkUrl(prefix);
            if (direct) return direct;
            const url = await discoverChunkUrl(prefix);
            if (url) return url;
        }
        await wait(100);
    }
    return "";
}

let blinkLoadPromise = null;
/** 提前把 Blink 引擎（window.Blockly）拉起来，保证打开作品时扩展积木定义早于脚本渲染 */
function ensureBlinkLoaded() {
    if (window.Blockly) {
        installLegacyBlinkExtensions();
        return Promise.resolve(true);
    }
    if (blinkLoadPromise) return blinkLoadPromise;
    blinkLoadPromise = (async () => {
        try {
            const url = await waitForChunkUrl("blink-native-fields", 12000);
            if (!url) return false;
            await import(url);
            for (let i = 0; i < 100 && !window.Blockly; i++) await wait(20);
            if (window.Blockly) installLegacyBlinkExtensions();
            return !!window.Blockly;
        } catch (e) {
            error("预加载 KN Next Blink 失败", e);
            return false;
        }
    })().then(result => {
        if (!result) blinkLoadPromise = null;
        return result;
    });
    return blinkLoadPromise;
}

let catalogModulePromise = null;
async function getCatalogModule() {
    if (!catalogModulePromise) {
        catalogModulePromise = (async () => {
            const url = await waitForChunkUrl("kn-catalog", 15000);
            if (!url) return null;
            try {
                return await import(url);
            } catch (e) {
                error("读取 KN Next 积木目录 chunk 失败", e);
                return null;
            }
        })();
    }
    return catalogModulePromise;
}

/** 在 kn-catalog 导出里找负责算 contentHash 的函数（Sl：返回 { candidate, canonical, contentHash, usage }） */
function findContentHashFunction(namespace) {
    if (!namespace) return null;
    for (const value of Object.values(namespace)) {
        if (typeof value !== "function") continue;
        let source = "";
        try {
            source = Function.prototype.toString.call(value);
        } catch (e) {
            continue;
        }
        if (source.includes("contentHash") && source.includes("candidate") && source.includes("canonical")) return value;
    }
    return null;
}

async function computeContentHash(document) {
    const namespace = await getCatalogModule();
    const fn = findContentHashFunction(namespace);
    if (!fn) return "";
    try {
        const result = fn(document);
        if (typeof result === "string") return result;
        return (result && result.contentHash) || "";
    } catch (e) {
        error("KN Next 重算 contentHash 失败", e);
        return "";
    }
}

// ---------- registry / RuntimeManager 原型补丁 ----------

function buildResponder(id, triggerFunction) {
    return {
        namespace: "",
        id,
        respond: {
            to_action: { namespace: "", id },
            type: "action",
            async: false,
            entity_specific: false,
            trigger_function: triggerFunction,
        },
    };
}

function rememberRegistry(registry) {
    if (registry) latestRegistry = registry;
}

function applyPendingToRegistry(registry) {
    if (!registry || !originalRegister) return;
    let state = registryStates.get(registry);
    if (!state) {
        state = { domains: new Map(), actions: new Map() };
        registryStates.set(registry, state);
    }
    for (const [id, func] of pendingDomains) {
        if (state.domains.get(id) === func) continue;
        try {
            originalRegister.call(registry, { namespace: "", id, domain_function: func });
            state.domains.set(id, func);
        } catch (e) {
            error("KN Next 注册扩展积木失败", id, e);
        }
    }
    for (const [id, triggerFunction] of pendingActions) {
        if (state.actions.get(id) === triggerFunction) continue;
        try {
            if (!state.actions.has(id) && typeof originalRegisterActionType === "function") {
                originalRegisterActionType.call(registry, { namespace: "", id });
            }
            originalRegister.call(registry, buildResponder(id, triggerFunction));
            state.actions.set(id, triggerFunction);
        } catch (e) {
            error("KN Next 注册扩展事件失败", id, e);
        }
    }
}

function patchRegistryPrototype(registryProto) {
    if (!registryProto) return;
    originalRegister = registryProto.__cuelKnnOriginalRegister || registryProto.register;
    originalRegisterActionType = registryProto.__cuelKnnOriginalAction || registryProto.register_action_type;
    if (registryProto.__cuelKnnPatched) return;
    registryProto.register = function (entry) {
        rememberRegistry(this);
        applyPendingToRegistry(this);
        return originalRegister.call(this, entry);
    };
    registryProto.register_action_type = function (entry) {
        rememberRegistry(this);
        applyPendingToRegistry(this);
        return originalRegisterActionType.call(this, entry);
    };
    defineHidden(registryProto, "__cuelKnnOriginalRegister", originalRegister);
    defineHidden(registryProto, "__cuelKnnOriginalAction", originalRegisterActionType);
    defineHidden(registryProto, "__cuelKnnPatched", true);
}

function patchRuntimeManagerPrototype(rmProto) {
    if (!rmProto) return;
    for (const key of Object.getOwnPropertyNames(rmProto)) {
        if (key === "constructor") continue;
        const desc = Object.getOwnPropertyDescriptor(rmProto, key);
        if (!desc || typeof desc.value !== "function") continue;
        const orig = desc.value;
        if (orig.__cuelKnnWrapped) continue;
        const wrapped = function (...args) {
            if (this && this !== dummyRuntimeManager) {
                latestRuntimeManager = this;
                if (this.data) latestRuntimeData = this.data;
            }
            return orig.apply(this, args);
        };
        defineHidden(wrapped, "__cuelKnnWrapped", true);
        try {
            Object.defineProperty(rmProto, key, { value: wrapped, writable: true, configurable: true });
        } catch (e) {}
    }
}

function createHeartFacade() {
    const registryView = {
        domain_function: {},
        domain_function_list: [],
        domain_function_types: [],
        domain_function_index: {},
    };
    return {
        get registry() {
            return registryView;
        },
        get runtime_manager() {
            return latestRuntimeManager || dummyRuntimeManager;
        },
        get_runtime_manager() {
            return latestRuntimeManager || dummyRuntimeManager;
        },
        get runtime_data() {
            return latestRuntimeData || latestRuntimeManager?.data || dummyRuntimeManager?.data || null;
        },
        get_runtime_data() {
            return this.runtime_data;
        },
        get_event_bus() {
            return latestRuntimeManager?.events || latestRuntimeManager?.event_bus || dummyEventBus;
        },
        get_registry() {
            return latestRegistry || dummyRegistry;
        },
        get_statistics() {
            return dummyHeart?.get_statistics?.();
        },
    };
}

async function setupHeartRuntime() {
    if (heartReadyPromise) return heartReadyPromise;
    heartReadyPromise = (async () => {
        const stageUrl = await waitForChunkUrl("kn-stage-shared", 20000);
        if (!stageUrl) throw new Error("等待 kn-stage-shared chunk 超时");
        const namespace = await import(stageUrl);
        let factoryWrapper;
        for (const value of Object.values(namespace)) {
            if (value && typeof value.new_heart === "function") {
                factoryWrapper = value;
                break;
            }
        }
        if (!factoryWrapper) throw new Error("kn-stage-shared 中未找到 new_heart");
        dummyHeart = factoryWrapper.new_heart({ version: 1 });
        dummyRegistry = dummyHeart.get_registry();
        dummyRuntimeManager = dummyHeart.get_runtime_manager();
        dummyEventBus = dummyHeart.get_event_bus?.();
        latestRuntimeData = dummyRuntimeManager?.data || dummyHeart.get_runtime_data?.() || null;
        patchRegistryPrototype(Object.getPrototypeOf(dummyRegistry));
        patchRuntimeManagerPrototype(Object.getPrototypeOf(dummyRuntimeManager));
        setHeart(createHeartFacade());
        log("KN Next heart 运行时已接入");
        return true;
    })();
    try {
        return await heartReadyPromise;
    } catch (e) {
        heartReadyPromise = null;
        throw e;
    }
}

// ---------- 宿主积木目录补丁 ----------
//
// KN Next 的 Blink 只负责画/编辑积木；脚本图校验、文本互转、剪贴板等都会通过
// composition.blocks.get(opcode) 查宿主积木目录，查不到就报
// 「UNSUPPORTED_OPCODE / 尚未支持积木 {type}」并把积木替换成 kn_preserved_* 占位。
// 目录 get 实际读的是一个原生 Map（只包含已安装模块的官方积木），
// 这里给 Map.prototype.get 加一层针对扩展积木的兜底：仅当目标 Map 的已有值是
// 积木目录条目（含 definition/opcode）且查询的 key 是扩展积木类型时返回自建条目。

const hostBlockEntries = new Map(); // blockType -> catalog entry
const hostOpDescriptors = new Map(); // opName(ext block type) -> KN Next 新指令引擎操作描述
const modernBlockShapes = new Map(); // kn2_ext_* -> 新指令引擎节点 shape
let mapGetPatched = false;
const hostBlockMaps = new WeakSet();
const paletteNodeMaps = new WeakSet();
const opTableMaps = new WeakSet();
const callsMaps = new WeakSet();
let originalMapGet = null;
let originalMapHas = null;
let originalMapEntries = null;
let originalMapIterator = null;
let originalMapForEach = null;

function isHostBlockMap(map) {
    if (!map || typeof map.values !== "function") return false;
    if (hostBlockMaps.has(map)) return true;
    let inspected = 0;
    for (const value of map.values()) {
        if (
            value &&
            typeof value === "object" &&
            value.definition &&
            typeof value.opcode === "string" &&
            value.definition.type === value.opcode
        ) {
            hostBlockMaps.add(map);
            return true;
        }
        if (++inspected >= 16) break;
    }
    return false;
}

/** KN Next 新指令引擎的调色板节点表：值形如 { op, fields, editable, inputs, statements } */
function isPaletteNodeMap(map) {
    if (!map || typeof map.values !== "function") return false;
    if (paletteNodeMaps.has(map)) return true;
    let inspected = 0;
    for (const value of map.values()) {
        if (
            value &&
            typeof value === "object" &&
            typeof value.op === "string" &&
            Array.isArray(value.editable) &&
            Array.isArray(value.inputs) &&
            Array.isArray(value.statements)
        ) {
            paletteNodeMaps.add(map);
            return true;
        }
        if (++inspected >= 12) break;
    }
    return false;
}

/** 目标能力 builder 生成的 calls 表（op 名 -> { signature, opcode, menus, ... }） */
function isCallsMap(map) {
    if (!map || typeof map.values !== "function") return false;
    if (callsMaps.has(map)) return true;
    let inspected = 0;
    for (const value of map.values()) {
        if (
            value &&
            typeof value === "object" &&
            typeof value.opcode === "string" &&
            value.signature &&
            ("menus" in value || "operation" in value || "statementBody" in value)
        ) {
            callsMaps.add(map);
            return true;
        }
        if (++inspected >= 8) break;
    }
    return false;
}

/** 新指令引擎的操作表 ml：含 on.start -> on_running_group_activated 映射 */
function isOpTableMap(map) {
    if (!map || typeof map.get !== "function") return false;
    if (opTableMaps.has(map)) return true;
    try {
        const probe = originalMapGet ? originalMapGet.call(map, "on.start") : undefined;
        if (probe && typeof probe === "object" && probe.opcode === "on_running_group_activated") {
            opTableMaps.add(map);
            return true;
        }
    } catch (e) {}
    return false;
}

function* extraOpTableEntries(map) {
    if (!hostOpDescriptors.size) return;
    for (const [key, value] of originalMapEntries.call(hostOpDescriptors)) {
        if (originalMapGet && originalMapGet.call(map, key) !== undefined) continue;
        yield [key, value];
    }
}

function makeOpTableIterator(map, baseIterator) {
    return {
        next() {
            const step = baseIterator.next();
            if (!step.done) return step;
            if (!this._extra) this._extra = extraOpTableEntries(map);
            const extra = this._extra.next();
            return extra.done ? { done: true, value: undefined } : extra;
        },
        [Symbol.iterator]() {
            return this;
        },
    };
}

function installHostBlockPatch() {
    if (mapGetPatched) return;
    mapGetPatched = true;
    originalMapGet = Map.prototype.get;
    originalMapHas = Map.prototype.has;
    originalMapEntries = Map.prototype.entries;
    originalMapIterator = Map.prototype[Symbol.iterator];
    originalMapForEach = Map.prototype.forEach;
    Map.prototype.get = function (key) {
        const value = originalMapGet.call(this, key);
        if (value !== undefined || typeof key !== "string") return value;
        if (originalMapHas.call(hostBlockEntries, key) && isHostBlockMap(this)) return originalMapGet.call(hostBlockEntries, key);
        if (originalMapHas.call(hostOpDescriptors, key) && isOpTableMap(this)) return originalMapGet.call(hostOpDescriptors, key);
        if (originalMapHas.call(modernBlockShapes, key) && isPaletteNodeMap(this)) return originalMapGet.call(modernBlockShapes, key);
        return value;
    };
    Map.prototype.has = function (key) {
        if (originalMapHas.call(this, key)) return true;
        if (typeof key !== "string") return false;
        if (originalMapHas.call(hostBlockEntries, key) && isHostBlockMap(this)) return true;
        if (originalMapHas.call(hostOpDescriptors, key) && (isOpTableMap(this) || isCallsMap(this))) return true;
        if (originalMapHas.call(modernBlockShapes, key) && isPaletteNodeMap(this)) return true;
        return false;
    };
    Map.prototype[Symbol.iterator] = function () {
        if (!hostOpDescriptors.size || !isOpTableMap(this)) return originalMapIterator.call(this);
        return makeOpTableIterator(this, originalMapIterator.call(this));
    };
    Map.prototype.entries = function () {
        if (!hostOpDescriptors.size || !isOpTableMap(this)) return originalMapEntries.call(this);
        return makeOpTableIterator(this, originalMapEntries.call(this));
    };
    Map.prototype.forEach = function (callback, thisArg) {
        if (hostOpDescriptors.size && isOpTableMap(this)) {
            for (const [key, value] of originalMapEntries.call(hostOpDescriptors)) {
                if (originalMapGet.call(this, key) === undefined) callback.call(thisArg, value, key, this);
            }
        }
        return originalMapForEach.call(this, callback, thisArg);
    };
}

/** 把扩展积木定义清理成纯 JSON（去掉 function / 自定义下划线字段 / DOM 引用） */
function sanitizeBlockDefinition(definition) {
    try {
        return JSON.parse(
            JSON.stringify(definition, (key, value) => {
                if (typeof value === "function") return undefined;
                if (typeof key === "string" && key.startsWith("_")) return undefined;
                return value;
            }),
        );
    } catch (e) {
        const copy = {};
        for (const key of Object.keys(definition || {})) {
            if (typeof definition[key] === "function" || key.startsWith("_")) continue;
            copy[key] = definition[key];
        }
        return copy;
    }
}

function makeHostBlockEntry(type, definition, label, extType) {
    return Object.freeze({
        opcode: type,
        definition,
        execution: "handler",
        moduleId: "cueloader",
        moduleVersion: "1.0.0",
        label: label || definition.message0 || type,
        extType,
        target: () => ({ supported: true }),
        reference: () => undefined,
    });
}

// ---------- 新指令引擎（OpcodeBlinkBoard / kn.opcode）兼容 ----------

function modernBlockType(legacyType) {
    return legacyType.startsWith("kn2_") ? legacyType : "kn2_" + String(legacyType).replaceAll(".", "_");
}

function normalizeChecks(check) {
    if (check === undefined || check === null || check === true) return [];
    return (Array.isArray(check) ? check : [check]).map(item => String(item).toLowerCase());
}

/** 旧 check（Number/String/Boolean/Array/Any...）→ 新引擎端口/结果类型 */
function mapValueType(check, fallback = "unknown") {
    const checks = normalizeChecks(check);
    if (!checks.length) return fallback;
    if (checks.includes("any") || checks.includes("undefined")) return "unknown";
    if (checks.includes("array")) return checks.length === 1 ? "list" : "unknown";
    if (checks.length === 1) {
        if (checks[0] === "number") return "number";
        if (checks[0] === "string") return "string";
        if (checks[0] === "boolean") return "boolean";
        if (checks[0] === "function") return "unknown";
    }
    if (checks.every(item => ["number", "string", "boolean"].includes(item))) return "scalar";
    return "unknown";
}

function mapOutputType(output) {
    if (output === undefined || output === null || output === true) return "unknown";
    return mapValueType(output, "unknown");
}

/** 旧积木定义 → 新引擎操作描述（注入 ml 操作表） */
function makeOperationDescriptor(type, definition, isEvent) {
    const ports = [];
    const bodies = [];
    const seen = new Set();
    const pushPort = (name, portType) => {
        if (!name || seen.has(name)) return;
        seen.add(name);
        ports.push([name, portType]);
    };
    let argIndex = 0;
    while (Array.isArray(definition[`args${argIndex}`])) {
        for (const arg of definition[`args${argIndex}`]) {
            if (!arg || typeof arg !== "object" || !arg.name) continue;
            switch (arg.type) {
                case "input_value":
                    pushPort(arg.name, mapValueType(arg.check, "unknown"));
                    break;
                case "input_statement":
                    if (!bodies.includes(arg.name)) bodies.push(arg.name);
                    break;
                case "field_dropdown":
                case "field_neko_dropdown": {
                    const options = arg.options?.menu_generator_advanced ?? arg.options?.menu_generator ?? arg.options;
                    // fl() 遇到非数组 options 会直接抛错并拖垮整个调色板上下文，这里降级成普通字段
                    pushPort(arg.name, Array.isArray(options) ? "menu" : "eventName");
                    break;
                }
                case "field_colour":
                    pushPort(arg.name, "colour");
                    break;
                case "field_input":
                    // 新引擎没有通用可编辑文本字段，改成字符串值输入槽
                    pushPort(arg.name, "string");
                    break;
                case "field_number":
                    pushPort(arg.name, "number");
                    break;
                default:
                    break;
            }
        }
        argIndex++;
    }
    const kind = isEvent ? "event" : definition.output !== undefined ? "value" : "command";
    const descriptor = {
        opcode: type,
        kind,
        ports,
    };
    if (kind === "value") descriptor.result = mapOutputType(definition.output);
    if (bodies.length) descriptor.bodies = bodies;
    return descriptor;
}

/** 旧积木定义 → 新引擎 Blink 块定义（把新引擎不支持的 field_input/field_number 换成值插槽） */
function makeModernDefinition(type, definition) {
    const modern = sanitizeBlockDefinition(definition);
    modern.type = modernBlockType(type);
    let argIndex = 0;
    while (Array.isArray(modern[`args${argIndex}`])) {
        modern[`args${argIndex}`] = modern[`args${argIndex}`].map(arg => {
            if (!arg || typeof arg !== "object") return arg;
            if (arg.type === "field_input") {
                const check = arg.check || "String";
                delete arg.check;
                return { ...arg, type: "input_value", check };
            }
            if (arg.type === "field_number") {
                return { ...arg, type: "input_value", check: "Number" };
            }
            return arg;
        });
        argIndex++;
    }
    return modern;
}

function firstDropdownValue(arg) {
    const options = arg && (arg.options?.menu_generator_advanced ?? arg.options);
    if (!Array.isArray(options)) return "";
    for (const option of options) {
        if (Array.isArray(option) && option.length > 1) return String(option[1]);
    }
    return "";
}

function buildModernShape(descriptor, definition) {
    const fields = {};
    const editable = [];
    const inputs = [];
    for (const [name, portType] of descriptor.ports) {
        if (["menu", "colour", "key", "eventName", "seconds"].includes(portType)) {
            editable.push(name);
            if (portType === "menu") {
                const arg = findDefinitionArg(definition, name);
                fields[name] = firstDropdownValue(arg);
            } else if (portType === "colour") {
                const arg = findDefinitionArg(definition, name);
                fields[name] = String(arg?.value || "#ff9f43");
            } else if (portType === "seconds") fields[name] = 1;
            else fields[name] = "";
        } else {
            inputs.push(name);
        }
    }
    const shape = {
        op: descriptor.opcode,
        fields,
        editable,
        inputs,
        statements: descriptor.bodies ? [...descriptor.bodies] : [],
        root: descriptor.kind === "event",
    };
    if (descriptor.kind === "value") shape.output = descriptor.result || "unknown";
    return shape;
}

function findDefinitionArg(definition, name) {
    let argIndex = 0;
    while (Array.isArray(definition[`args${argIndex}`])) {
        const found = definition[`args${argIndex}`].find(arg => arg && arg.name === name);
        if (found) return found;
        argIndex++;
    }
    return undefined;
}

const EXT_CACHE_PREFIX = "cuel:knn:ext-meta:";

function currentProjectId() {
    try {
        return new URLSearchParams(location.search).get("project") || "";
    } catch (e) {
        return "";
    }
}

function saveExtMetaCache(ext) {
    try {
        if (!ext || !ext.type || !ext._toolboxXmls) return;
        const projectId = currentProjectId();
        if (!projectId) return;
        const key = EXT_CACHE_PREFIX + projectId;
        let cache = {};
        try {
            cache = JSON.parse(localStorage.getItem(key) || "{}") || {};
        } catch (e) {
            cache = {};
        }
        cache[ext.type] = {
            type: ext.type,
            title: ext.title,
            color: ext.color,
            icon: ext.icon?.normal ? { normal: ext.icon.normal } : undefined,
            toolbox: ext.toolbox,
            events: ext.events,
            _blocks: (ext._blocks || []).map(block => sanitizeBlockDefinition(block)),
        };
        localStorage.setItem(key, JSON.stringify(cache));
    } catch (e) {}
}

function readExtMetaCache() {
    try {
        const projectId = currentProjectId();
        if (!projectId) return [];
        const cache = JSON.parse(localStorage.getItem(EXT_CACHE_PREFIX + projectId) || "{}") || {};
        return Object.values(cache).filter(ext => ext && typeof ext.type === "string" && ext.type);
    } catch (e) {
        return [];
    }
}

let earlyRestorePromise = null;
/** 页面刚加载时，宿主的本地草稿校验会早于作品 GET / 扩展恢复执行；
 *  先用上次缓存的扩展积木元数据登记宿主目录，避免草稿里的扩展积木被判定为不支持。 */
function earlyRestoreHostBlocks() {
    if (earlyRestorePromise) return earlyRestorePromise;
    const cached = readExtMetaCache();
    if (!cached.length) return (earlyRestorePromise = Promise.resolve(false));
    earlyRestorePromise = (async () => {
        const ok = await ensureBlinkLoaded();
        if (!ok) return false;
        for (const ext of cached) registerExtHostBlocks(ext);
        log("KN Next 预登记扩展积木", cached.map(ext => ext.type).join(","));
        return true;
    })().catch(() => false);
    return earlyRestorePromise;
}

function registerExtHostBlocks(ext) {
    if (!ext || typeof ext !== "object") return;
    installHostBlockPatch();
    installLegacyBlinkExtensions();
    // 覆盖安装：先清掉该扩展旧的积木条目 / 操作描述 / 现代块定义
    for (const [type, entry] of [...hostBlockEntries]) {
        if (entry.extType === ext.type) hostBlockEntries.delete(type);
    }
    for (const [opName, descriptor] of [...hostOpDescriptors]) {
        if (descriptor.extType === ext.type) {
            hostOpDescriptors.delete(opName);
            modernBlockShapes.delete(modernBlockType(opName));
            try {
                delete window.Blockly?.Blocks?.[modernBlockType(opName)];
            } catch (e) {}
        }
    }
    const eventTypes = new Set((ext.events || []).map(event => `ext_${ext.type}_${event.type}`));
    for (const block of ext._blocks || []) {
        if (!block || typeof block.type !== "string" || !block.type) continue;
        const definition = sanitizeBlockDefinition(block);
        definition.type = block.type;
        if (definition.message0 === undefined) definition.message0 = block.type;
        hostBlockEntries.set(block.type, makeHostBlockEntry(block.type, definition, block.type, ext.type));

        const isEvent = eventTypes.has(block.type);
        const descriptor = makeOperationDescriptor(block.type, definition, isEvent);
        descriptor.extType = ext.type;
        hostOpDescriptors.set(block.type, descriptor);
        const modernType = modernBlockType(block.type);
        const modernDefinition = makeModernDefinition(block.type, definition);
        modernBlockShapes.set(modernType, buildModernShape(descriptor, modernDefinition));
        try {
            if (window.Blockly?.Blocks) {
                window.Blockly.Blocks[modernType] = {
                    init: function () {
                        this.jsonInit(modernDefinition);
                    },
                };
            }
        } catch (e) {}
    }
    // 事件参数在工具箱里的拖拽占位块（__clone__<paramBlockType>）：旧引擎校验兜底
    for (const event of ext.events || []) {
        for (const param of event.params || []) {
            const paramType = `ext_${ext.type}_${event.type}__event_param__${param.type}`;
            const cloneType = `__clone__${paramType}`;
            const definition = {
                type: cloneType,
                message0: param.text || "",
                args0: [],
                inputsInline: true,
                output: param.check || true,
            };
            hostBlockEntries.set(cloneType, makeHostBlockEntry(cloneType, definition, param.text || cloneType, ext.type));
        }
    }
    saveExtMetaCache(ext);
    log("KN Next 积木目录已登记扩展积木", ext.type);
}

function unregisterExtHostBlocks(extType) {
    for (const [type, entry] of [...hostBlockEntries]) {
        if (entry.extType === extType) hostBlockEntries.delete(type);
    }
    for (const [opName, descriptor] of [...hostOpDescriptors]) {
        if (descriptor.extType !== extType) continue;
        hostOpDescriptors.delete(opName);
        modernBlockShapes.delete(modernBlockType(opName));
        try {
            delete window.Blockly?.Blocks?.[modernBlockType(opName)];
        } catch (e) {}
    }
}

// ---------- 新指令引擎工具栏 ----------

function escapeXml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

/**
 * 新指令引擎的空数组字面量块类型不是 `kn2_array`，而是 `kn2_array_<sha256(canonical fields)>`
 * （宿主 script-search：`ho = "kn2_array_" + u({length:0})`，见 ls() 的 kn2_array 分支）。
 * 这里优先从宿主已注册的 Blocks 里取实际类型，避免写死哈希随宿主调整失效。
 */
function modernEmptyArrayType() {
    const Blocks = window.Blockly?.Blocks;
    if (!Blocks) return "";
    const expected = "kn2_array_9078c9cd848b021d6b424be69a6f26a65a9d35da7988a9720cd10caf00b6d89a";
    if (Blocks[expected]) return expected;
    for (const key of Object.keys(Blocks)) {
        if (/^kn2_array_[0-9a-f]{32,}$/.test(key)) return key;
    }
    return "";
}

function modernEmptyArrayShadow() {
    const type = modernEmptyArrayType();
    if (type) return `<shadow type="${type}"></shadow>`;
    if (window.Blockly?.Blocks?.kn2_pure_list_get) return `<shadow type="kn2_pure_list_get"><field name="list">?</field></shadow>`;
    return "";
}

function modernShadowXml(check, value) {
    const type = mapValueType(check || "String", "string");
    if (type === "number") return `<shadow type="kn2_number"><field name="value">${escapeXml(value === undefined || value === "" ? 0 : value)}</field></shadow>`;
    if (type === "boolean") return `<shadow type="kn2_boolean"><field name="value">${value === false || value === "false" ? "false" : "true"}</field></shadow>`;
    if (type === "list") return modernEmptyArrayShadow();
    return `<shadow type="kn2_string"><field name="value">${escapeXml(value ?? "")}</field></shadow>`;
}

function buildModernBlockXml(legacyType, definition) {
    if (!definition) return "";
    const parts = [];
    let argIndex = 0;
    while (Array.isArray(definition[`args${argIndex}`])) {
        for (const arg of definition[`args${argIndex}`]) {
            if (!arg || typeof arg !== "object" || !arg.name) continue;
            if (arg.type === "input_value") {
                const shadow = modernShadowXml(arg.check, arg.value);
                if (shadow) parts.push(`<value name="${escapeXml(arg.name)}">${shadow}</value>`);
            } else if (arg.type === "field_dropdown" || arg.type === "field_neko_dropdown") {
                parts.push(`<field name="${escapeXml(arg.name)}">${escapeXml(firstDropdownValue(arg))}</field>`);
            } else if (arg.type === "field_input") {
                parts.push(`<value name="${escapeXml(arg.name)}">${modernShadowXml("String", arg.value ?? "")}</value>`);
            } else if (arg.type === "field_number") {
                parts.push(`<value name="${escapeXml(arg.name)}">${modernShadowXml("Number", arg.value ?? 0)}</value>`);
            } else if (arg.type === "field_colour") {
                parts.push(`<field name="${escapeXml(arg.name)}">${escapeXml(arg.value || "#ff9f43")}</field>`);
            }
        }
        argIndex++;
    }
    return `<block type="${escapeXml(modernBlockType(legacyType))}">${parts.join("")}</block>`;
}

function parseXmlElement(text) {
    const doc = new DOMParser().parseFromString(text, "text/xml");
    return doc.documentElement;
}

function transformLegacyToolboxElement(node) {
    const clone = node.cloneNode(true);
    const renameField = (el, from, to) => {
        for (const field of el.children) {
            if (field.tagName === "field" && field.getAttribute("name") === from) field.setAttribute("name", to);
        }
    };
    const walk = el => {
        if (!el || el.nodeType !== 1) return;
        const tag = el.tagName.toLowerCase();
        const type = el.getAttribute("type");
        if (type) {
            if (tag === "block" && (type.startsWith("ext_") || type.startsWith("__clone__ext_"))) {
                el.setAttribute("type", modernBlockType(type));
            } else if (tag === "shadow") {
                if (type === "text") {
                    el.setAttribute("type", "kn2_string");
                    renameField(el, "TEXT", "value");
                } else if (type === "math_number") {
                    el.setAttribute("type", "kn2_number");
                    renameField(el, "NUM", "value");
                } else if (type === "logic_boolean") {
                    el.setAttribute("type", "kn2_boolean");
                    renameField(el, "BOOL", "value");
                } else if (type === "pure_list_get") {
                    const arrayType = modernEmptyArrayType();
                    if (arrayType) {
                        el.setAttribute("type", arrayType);
                        for (const field of [...el.children]) field.remove?.();
                    } else el.setAttribute("type", "kn2_pure_list_get");
                } else if (type.startsWith("ext_") || type.startsWith("__clone__ext_")) {
                    el.setAttribute("type", modernBlockType(type));
                }
            } else if (tag === "empty" && type === "logic_empty") {
                el.setAttribute("type", "kn2_empty");
            }
        }
        for (const child of [...el.children]) walk(child);
    };
    walk(clone);
    return clone;
}

const modernToolboxCache = new WeakMap();

function buildModernToolboxNodes(ext) {
    const cached = modernToolboxCache.get(ext);
    if (cached && cached.ref === ext._toolboxXmls) return cached.nodes;
    const nodes = [];
    for (const item of ext.toolbox || []) {
        try {
            if (item.type === "method") {
                const legacyType = `ext_${ext.type}_${item.block}`;
                const def = (ext._blocks || []).find(block => block.type === legacyType);
                if (def) nodes.push(parseXmlElement(buildModernBlockXml(legacyType, def)));
            } else if (item.type === "event") {
                const legacyType = `ext_${ext.type}_${item.block}`;
                const def = (ext._blocks || []).find(block => block.type === legacyType);
                if (!def) continue;
                const params = (ext.events || []).find(event => event.type === item.block)?.params || [];
                const values = params
                    .map(param => {
                        const paramType = `ext_${ext.type}_${item.block}__event_param__${param.type}`;
                        return `<value name="${escapeXml(param.text)}"><block type="${escapeXml(modernBlockType(paramType))}"></block></value>`;
                    })
                    .join("");
                nodes.push(parseXmlElement(`<block type="${escapeXml(modernBlockType(legacyType))}">${values}</block>`));
            } else if (item.type === "xml" && typeof item.text === "string") {
                nodes.push(transformLegacyToolboxElement(parseXmlElement(item.text)));
            }
            // label 在新引擎里没有对应的 flyout_line，直接略过，避免阻塞整块分类
        } catch (e) {
            error("构建 KN Next 扩展积木 XML 失败", ext.type, e);
        }
    }
    modernToolboxCache.set(ext, { ref: ext._toolboxXmls, nodes });
    return nodes;
}

/** 从工具箱 Tree 上摘掉一个节点（TreeNode.dispose 不会把自己从父节点移除） */
function removeToolboxChild(toolbox, child) {
    try {
        if (typeof toolbox?.remove_child === "function" && child?.get_tree?.() === toolbox) {
            toolbox.remove_child(child);
            return;
        }
        const list = toolbox?.children_;
        if (Array.isArray(list)) {
            const index = list.indexOf(child);
            if (index >= 0) list.splice(index, 1);
        }
        child?.dispose?.();
        child?.get_element?.()?.remove?.();
    } catch (e) {
        error("KN Next 移除扩展积木分类失败", e);
    }
}

function isModernWorkspace() {
    try {
        const Blocks = window.Blockly?.Blocks;
        if (!Blocks) return false;
        return Object.keys(Blocks).some(key => key.startsWith("kn2_") && !key.startsWith("kn2_ext_") && !key.startsWith("kn2___clone__"));
    } catch (e) {
        return false;
    }
}

// ---------- 顶部「扩展」菜单 ----------

const knMenuItems = []; // { text, proxy }
let knMenuHost = null;
let knMenuListenersBound = false;

const KNN_TRIGGER_ICON =
    '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4.5a1.8 1.8 0 1 1 3.6 0V6h3.4A1.5 1.5 0 0 1 18.5 7.5v3.4h1.5a1.8 1.8 0 1 1 0 3.6h-1.5v3.4a1.5 1.5 0 0 1-1.5 1.5h-3.4v-1.5a1.8 1.8 0 1 0-3.6 0v1.5H6.5A1.5 1.5 0 0 1 5 17.9v-3.3H3.5a1.8 1.8 0 1 1 0-3.6H5V7.5A1.5 1.5 0 0 1 6.5 6H10V4.5Z"/></svg>';

/** 菜单项图标（与 KN Next 顶部菜单同为线性风格） */
const KNN_MENU_ICONS = {
    导入扩展:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4"/><path d="m8 8 4-4 4 4"/><path d="M5 13v5a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 18v-5"/></svg>',
    扩展商城:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5 5.6 5h12.8L20 9.5"/><path d="M4 9.5h16V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9.5Z"/><path d="M9 20v-5.5h6V20"/></svg>',
    作品配置:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h10"/><path d="M18 7h2"/><circle cx="16" cy="7" r="2"/><path d="M4 17h4"/><path d="M12 17h8"/><circle cx="10" cy="17" r="2"/><path d="M4 12h6"/><path d="M14 12h6"/><circle cx="12" cy="12" r="2"/></svg>',
};
const KNN_MENU_DEFAULT_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/></svg>';

function setKnMenuOpen(host, open) {
    if (!host) return;
    host.classList.toggle("is-open", open);
    const trigger = host.querySelector(".cuel-knn-menu__trigger");
    if (trigger) trigger.setAttribute("aria-expanded", open ? "true" : "false");
}

function renderKnMenu(host) {
    const list = host?.querySelector(".kn-menu__list");
    if (!list) return;
    list.textContent = "";
    for (const item of knMenuItems) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "kn-menu__item cuel-knn-menu__item";
        button.setAttribute("role", "menuitem");
        button.setAttribute("aria-label", item.text);

        const main = document.createElement("span");
        main.className = "kn-menu__item-main";
        const icon = document.createElement("span");
        icon.className = "cuel-knn-menu__icon";
        icon.innerHTML = KNN_MENU_ICONS[item.text] || KNN_MENU_DEFAULT_ICON;
        const label = document.createElement("span");
        label.textContent = item.text;
        main.appendChild(icon);
        main.appendChild(label);
        button.appendChild(main);
        button.addEventListener("click", event => {
            event.stopPropagation();
            setKnMenuOpen(host, false);
            item.proxy.click();
        });
        list.appendChild(button);
    }
}

function mountKnMenu() {
    if (knMenuHost && knMenuHost.isConnected) return knMenuHost;
    const anchor = document.querySelector('button[aria-label="文件"],button[aria-label="File"]');
    if (!anchor || !anchor.parentNode) return null;
    ensureStyles("knn");
    const host = document.createElement("div");
    host.className = "cuel-knn-menu";
    host.innerHTML =
        `<button type="button" class="kn-btn kn-btn--header-slot cuel-knn-menu__trigger" aria-label="扩展" title="扩展" aria-haspopup="menu" aria-expanded="false">${KNN_TRIGGER_ICON}</button>` +
        '<div class="kn-menu cuel-knn-menu__dropdown" role="menu" tabindex="-1"><div class="kn-menu__list" role="none"></div></div>';
    const trigger = host.querySelector(".cuel-knn-menu__trigger");
    trigger.addEventListener("click", event => {
        event.stopPropagation();
        setKnMenuOpen(host, !host.classList.contains("is-open"));
    });
    if (!knMenuListenersBound) {
        knMenuListenersBound = true;
        document.addEventListener("click", event => {
            if (knMenuHost && !knMenuHost.contains(event.target)) setKnMenuOpen(knMenuHost, false);
        });
        document.addEventListener("keydown", event => {
            if (event.key === "Escape" && knMenuHost) setKnMenuOpen(knMenuHost, false);
        });
    }
    // 代理按钮必须挂在文档里，click() 才会触发调用方绑定的 click 监听
    for (const item of knMenuItems) host.appendChild(item.proxy);
    renderKnMenu(host);
    anchor.parentNode.insertBefore(host, anchor.nextSibling);
    knMenuHost = host;
    return host;
}

// ---------- 持久化：fetch 拦截 ----------

let lastLoadedSignature = "";

function parseUrl(url) {
    try {
        return new URL(url, location.href);
    } catch (e) {
        return null;
    }
}

/** 创建/保存作品的接口路径：POST /api/v1/projects 或 POST /api/v1/projects/:id/revisions */
function isSaveDocumentUrl(pathname) {
    return /^\/api\/v1\/projects$/.test(pathname) || /^\/api\/v1\/projects\/[^/]+\/revisions$/.test(pathname);
}

/** 打开作品的快照接口：GET /api/v1/projects/:id */
function isProjectSnapshotUrl(pathname) {
    return /^\/api\/v1\/projects\/[^/]+$/.test(pathname);
}

function buildExtensionRecord(payload) {
    const data = {};
    if (payload?.CUE && typeof payload.CUE === "object" && Object.keys(payload.CUE).length) data.CUE = payload.CUE;
    if (payload?.CUE_CONFIG && typeof payload.CUE_CONFIG === "object" && Object.keys(payload.CUE_CONFIG).length) data.CUE_CONFIG = payload.CUE_CONFIG;
    if (!Object.keys(data).length) return null;
    return { dataVersion: 1, assetIds: [], data };
}

export class KnnAdapter extends Adapter {
    // ---------- 宿主运行时 ----------

    async getWebpackReq() {
        // KN Next 是 Vite ESM 应用，没有 webpack require；返回 true 让 main 继续走 getHeart
        log("KN Next 无 webpack require，跳过");
        return true;
    }

    async getHeart() {
        installHostBlockPatch();
        installLegacyBlinkExtensions();
        try {
            await setupHeartRuntime();
            installLegacyBlinkExtensions();
            return !!heart;
        } catch (e) {
            log("等待 KN Next heart 运行时：", e && e.message ? e.message : e);
            return false;
        }
    }

    registerHostBlocks(ext) {
        registerExtHostBlocks(ext);
    }

    unregisterHostBlocks(extType) {
        unregisterExtHostBlocks(extType);
    }

    needsCompilerInjection() {
        // 新 heart 的编译/执行单元不接受旧 OptiCompiler 注入
        return false;
    }

    supportsRunManager() {
        // KN Next 的 RuntimeManager 没有 run_mgr
        return false;
    }

    registerDomainFunction(stillHeart, name, func) {
        pendingDomains.set(name, func);
        if (latestRegistry) applyPendingToRegistry(latestRegistry);
    }

    registerAction(stillHeart, id, triggerFunction) {
        pendingActions.set(id, triggerFunction);
        if (latestRegistry) applyPendingToRegistry(latestRegistry);
    }

    // ---------- 编辑器 UI ----------

    async reloadToolbox() {
        mountKnMenu();
        installLegacyBlinkExtensions();
        const workspace = await getWorkspace();
        const toolbox = workspace.toolbox_;
        if (!toolbox) return;
        const children = [...(toolbox.children_ || [])];
        // 清掉已卸载 / 重复登记的扩展分类（TreeNode.dispose 只清自身 children_，
        // 必须走 remove_child 才会从工具箱里摘掉，否则旧分类会残留并和新建分类重名）
        const seenExtIds = new Set();
        for (const child of children) {
            if (!child || typeof child !== "object" || !("__cuelExtId" in child)) continue;
            const id = child.__cuelExtId;
            const ext = exts[id];
            if (!ext || !ext._toolboxXmls || seenExtIds.has(id)) {
                removeToolboxChild(toolbox, child);
            } else seenExtIds.add(id);
        }
        // KN Next 有「经典积木（旧 Blink 块）」和「新指令引擎（kn2_* 块）」两种工作区：
        // 经典工作区直接用旧式工具箱 XML（模板里的 text/math_number 影子块配合已补齐的
        // text_quotes 扩展即可正常渲染）；新引擎工作区才需要生成 kn2_* 块与 kn2_* 影子块。
        const modern = isModernWorkspace();
        Object.keys(exts).forEach(id => {
            const ext = exts[id];
            if (!ext?._toolboxXmls) return;
            const existing = toolbox.children_?.find(e => e.name_ == "ext_" + id);
            // 同一版本已经在对应模式下挂上就不重复重建，避免 flyout 选中状态被定时刷新打断
            if (existing && existing.__cuelToolboxRef === ext._toolboxXmls && existing.__cuelToolboxModern === modern) return;
            if (existing) removeToolboxChild(toolbox, existing);
            const iconSize = "36px";
            const nodeConfig = {
                name: "ext_" + id,
                color: ext.color,
                blocks: modern ? buildModernToolboxNodes(ext) : ext._toolboxXmls,
            };
            if (isTurboWarpExt(id)) {
                nodeConfig.text = ext.title;
            } else {
                nodeConfig.icon = { html: `<img src="${ext.icon?.normal}" draggable="false" style="height:${iconSize};width:${iconSize};">` };
            }
            const node = toolbox.new_node(nodeConfig);
            node.__cuelExtId = id;
            node.__cuelToolboxRef = ext._toolboxXmls;
            node.__cuelToolboxModern = modern;
            toolbox.add(node);
        });
    }

    async addMenuButton(text) {
        // 编辑器顶部栏加载完成前先等「文件」按钮出现
        let anchor = document.querySelector('button[aria-label="文件"]');
        const started = Date.now();
        while (!anchor && Date.now() - started < 30000) {
            await wait(200);
            anchor = document.querySelector('button[aria-label="文件"]');
        }
        const proxy = document.createElement("button");
        proxy.type = "button";
        proxy.className = "cuel-knn-menu__proxy";
        proxy.dataset.cuelMenuText = text;
        knMenuItems.push({ text, proxy });
        const host = mountKnMenu();
        if (host && !host.contains(proxy)) host.appendChild(proxy);
        if (host) renderKnMenu(host);
        return proxy;
    }

    applyFix() {
        ensureStyles("fixes");
    }

    autoRun() {
        return clickFirstSelector([
            'button[aria-label="运行作品"]',
            '[aria-label="运行作品"]',
            "#btn_trigger",
            "#playerStart",
        ]);
    }

    // ---------- 作品数据持久化 ----------

    async prepareFetchRequest({ url, method, bodyText, getWorkExtPayload, error: logError }) {
        if (method !== "POST" || typeof bodyText !== "string") return undefined;
        const parsed = parseUrl(url);
        if (!parsed || !isSaveDocumentUrl(parsed.pathname)) return undefined;
        let payload;
        try {
            payload = JSON.parse(bodyText);
        } catch (e) {
            return undefined;
        }
        const doc = payload && payload.document;
        if (!doc || typeof doc !== "object") return undefined;

        const record = buildExtensionRecord(getWorkExtPayload());
        const existing = doc.extensions && doc.extensions[CUE_EXT_KEY];
        if (!record && !existing) return undefined;
        const nextDoc = { ...doc };
        if (record) nextDoc.extensions = { ...(doc.extensions || {}), [CUE_EXT_KEY]: record };
        else {
            const extensions = { ...(doc.extensions || {}) };
            delete extensions[CUE_EXT_KEY];
            nextDoc.extensions = extensions;
        }
        const contentHash = await computeContentHash(nextDoc);
        if (!contentHash) {
            logError("KN Next 无法重算 contentHash，跳过扩展数据写入");
            return undefined;
        }
        const originalContentHash = typeof payload.contentHash === "string" ? payload.contentHash : "";
        payload.document = nextDoc;
        payload.contentHash = contentHash;
        log("KN Next 保存时写入扩展数据");
        // 宿主的保存回执校验会把回执哈希与本地快照哈希比对（F → te）。
        // 这里改了发送文档，回执哈希会跟着变，需要在 handleFetchResponse 里还原成原哈希。
        return {
            body: JSON.stringify(payload),
            meta: { originalContentHash: originalContentHash && originalContentHash !== contentHash ? originalContentHash : "" },
        };
    }

    async handleFetchResponse({ url, method, response, requestMeta, installWorkExtData, error: logError }) {
        // 1) 保存/创建作品：把改写 contentHash 后的回执还原成宿主原本预期的哈希
        if (method === "POST" && requestMeta?.originalContentHash && response && response.ok) {
            const parsedSave = parseUrl(url);
            if (parsedSave && isSaveDocumentUrl(parsedSave.pathname)) {
                try {
                    const json = await response.clone().json();
                    if (json && typeof json === "object" && typeof json.contentHash === "string" && json.contentHash !== requestMeta.originalContentHash) {
                        json.contentHash = requestMeta.originalContentHash;
                        return new Response(JSON.stringify(json), {
                            status: response.status,
                            statusText: response.statusText,
                            headers: { "Content-Type": response.headers.get("Content-Type") || "application/json" },
                        });
                    }
                } catch (e) {
                    logError("KN Next 还原保存回执 contentHash 失败", e);
                }
            }
        }
        // 2) 打开作品：从快照里提取扩展数据
        if (method !== "GET" || !response || !response.ok) return undefined;
        const parsed = parseUrl(url);
        if (!parsed || !isProjectSnapshotUrl(parsed.pathname)) return undefined;
        let json;
        try {
            json = await response.clone().json();
        } catch (e) {
            return undefined;
        }
        const candidates = [json?.document, json?.body?.document, json?.data?.document];
        let data = null;
        for (const doc of candidates) {
            const record = doc && doc.extensions && doc.extensions[CUE_EXT_KEY];
            if (record && record.dataVersion === 1 && record.data && typeof record.data === "object") {
                data = record.data;
                break;
            }
        }
        if (!data) return undefined;
        const signature = `${parsed.pathname}:${json?.contentHash || ""}:${JSON.stringify(data).length}`;
        if (signature === lastLoadedSignature) return undefined;
        lastLoadedSignature = signature;
        log("KN Next 打开作品，恢复扩展数据");
        const task = (async () => {
            await ensureBlinkLoaded();
            await installWorkExtData(data);
        })().catch(e => logError("KN Next 安装作品扩展失败", e));
        // 正常情况下 Blink / heart 在项目响应返回前已加载完；加超时兜底避免宿主等待响应被卡死
        await Promise.race([task, wait(INSTALL_WAIT_MS)]);
        return undefined;
    }
}

earlyRestoreHostBlocks();

export const knn = new KnnAdapter();
