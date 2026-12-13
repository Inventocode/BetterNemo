// KN 文本互转：把扩展积木接进宿主的「复制所有积木文本 / 粘贴文本为积木」。
//
// 宿主的两个方向各由一个懒创建的单例承担（第一次用文本功能时才建）：
//   blockGenerater：文本 → 积木 JSON
//   blockParser   ：积木 JSON → 文本
// 两个单例各持一份 configOptions：
//   blocksOptions  ：关键字 → { type, args }，文本里的 `关键字(参数…)` 靠它对应到积木
//   chineseNameDict：关键字 → 积木 type（注意方向！宿主 getJsonConfig 会把它反转后按 type 查）
// 这两张表里只有宿主内置积木。于是含扩展积木的作品：blockParser 抛「<type> 属于未知指令」，
// 「复制所有积木文本」整段失败；blockGenerater 则把不认识的调用塞进占位积木。
//
// 这里按扩展的积木定义（message0 / args0）生成等价的 blocksOptions 条目，注入两个单例：
// 单向注入即同时覆盖「文本转积木」与「积木转文本」，因为两边读的是同一套 configOptions 结构。
// 卸载扩展时撤掉对应条目，避免文本里出现已卸载积木的关键字。
//
// 注意三点：
//   1. 两个单例是懒创建的，且**构造时各把配置包成一份 `new ly(cfg)` 的私有副本，之后只读**：
//      宿主每次转文本只会把 `getBcmTranslatorConfigOptions()` 重新合并进 BlockGenerater，
//      BlockParser 那边再没有任何合并机会。所以不能只在安装时改一次配置，必须在两个单例的
//      `parse` / `generateBlockJsons` 上挂钩子——在真正读配置的那一刻把缺的积木类型补齐。
//      钩子是实例自有属性、可写（宿主用 defineProperty writable:true 定义），不会影响其它实例。
//   2. 关键字沿用宿主风格：`文本前缀_静态文字`。默认前缀是扩展 type（宿主内置积木是纯中文，
//      如「当开始运行」；第三方扩展彼此重名的概率太高，加前缀既防串台也让文本里能看出是哪个扩展的）。
//      扩展可以用 `knTextPrefix` 改前缀、积木可以用 `knText` 改模板（`%1..%N` 对应 args0 顺序）。
//   3. 补登记有两个来源：积木注册表（拿得到定义就带参数）与画布上真实出现的积木
//      （旧版本扩展残留的积木，注册表里可能已经没有定义，只能退化成无参调用）。

import { ENV, isEnv } from "../../core/env.js";
import { log, error, getBlockDefine } from "../../core/utils.js";
import { exts, webpackReq } from "../../core/store.js";
import { scanCachedModules, probeFactories } from "../../core/probe.js";

/** 探测单例注册表用的哨兵键：命中后留在 Map 里也不影响宿主 */
const PROBE_KEY = "__cuel_block___";
/** 宿主还没就绪（Bcm / Blink 未初始化）时的重试节奏 */
const RETRY_INTERVAL = 500;
const RETRY_LIMIT = 60;
/** 普通文本字段：值直接写回 fields，不需要下拉表 */
const TEXT_FIELD_TYPES = new Set(["field_input", "field_textinput", "field_number", "field_angle", "field_multiline_input"]);

/** 宿主单例注册表（has / get / set 三件套） */
let registry = null;
/** 宿主懒加载的翻译器配置模块：建单例 + 提供它内置的 blocksOptions */
let hostApi = null;
/** [blockGenerater.configOptions, blockParser.configOptions] */
let configs = null;
/** 待注入的扩展（宿主没就绪时先攒着，就绪后统一补） */
const pending = new Set();
let retryTimer = 0;
let retries = 0;

// ==================== 宿主接口探测 ====================

/**
 * 注册表的形状校验：它的取值函数在键不存在时会抛 `No instance of type ...`。
 * 导出名会被压缩改名，只能按行为探。
 */
function isRegistry(value) {
    if (!value || (typeof value !== "object" && typeof value !== "function")) return false;
    if (typeof value.NX !== "function" || typeof value.i !== "function" || typeof value.s8 !== "function") return false;
    try {
        if (value.NX(PROBE_KEY)) return true;
    } catch (e) {}
    try {
        value.s8(PROBE_KEY);
        return false;
    } catch (e) {
        if (!String(e && e.message).includes("No instance of type")) return false;
    }
    try {
        value.i(PROBE_KEY, PROBE_KEY);
        return value.NX(PROBE_KEY) && value.s8(PROBE_KEY) === PROBE_KEY;
    } catch (e) {
        return false;
    }
}

function getRegistry() {
    if (registry) return registry;
    if (!webpackReq) return null;
    const pick = value => (isRegistry(value) ? value : undefined);
    let found = scanCachedModules(webpackReq, pick);
    if (!found) found = probeFactories(webpackReq, { sourceMatch: source => source.includes("No instance of type"), visit: pick });
    if (found) {
        registry = found;
        log("文本互转：已找到宿主单例注册表");
    }
    return registry || null;
}

const pickHostApi = value =>
    value && typeof value.initBcmTranslatorBlockOptions === "function" && typeof value.getBcmTranslatorConfigOptions === "function"
        ? value
        : undefined;

/** 宿主翻译器模块已被别的功能拉起来时，直接复用（只读缓存，零副作用） */
function getHostApi() {
    if (hostApi) return hostApi;
    if (!webpackReq) return null;
    const found = scanCachedModules(webpackReq, pickHostApi);
    if (found) hostApi = found;
    return hostApi || null;
}

/**
 * 按宿主自己的懒加载顺序把翻译器模块拉起来。
 *
 * 宿主是在用到文本功能时才 `Promise.all([n.e(1359), n.e(3685)]).then(n.bind(n,13685))`，
 * 也就是说那个模块的依赖横跨几个 chunk，光 `require(13685)` 会因依赖缺失而抛错。
 * chunk id 与模块 id 每个版本都会变，所以这里从宿主自己的模块工厂源码里把它们读出来，
 * 不写死数字；不实例化任何无关模块，只把宿主本来就要加载的那几个 chunk 补上。
 * 模块工厂是静态的，扫一遍就够，结果缓存起来（重试时不再重复扫 32MB 源码）。
 */
let locatedLoader;
function findTextApiLoader() {
    if (locatedLoader !== undefined) return locatedLoader;
    locatedLoader = null;
    const factories = webpackReq && webpackReq.m;
    if (!factories) return null;
    for (const id of Object.keys(factories)) {
        let source;
        try {
            source = typeof factories[id] === "function" ? factories[id].toString() : "";
        } catch (e) {
            continue;
        }
        // 文本互转模块的特征：把两个单例挂在 "blockGenerater" 名下，且用 Promise.all 预加载依赖
        if (!source.includes("blockGenerater") || !source.includes("Promise.all(")) continue;
        const bind = source.match(/\.bind\(\s*[\w$]+\s*,\s*(\d+)\s*\)/);
        if (!bind) continue;
        const chunks = [...source.matchAll(/\.e\((\d+)\)/g)].map(match => match[1]);
        locatedLoader = { moduleId: bind[1], chunks: [...new Set(chunks)] };
        break;
    }
    return locatedLoader;
}

let hostApiTask = null;

function loadHostApi() {
    if (hostApi) return Promise.resolve(hostApi);
    if (hostApiTask) return hostApiTask;
    hostApiTask = (async () => {
        const located = findTextApiLoader();
        if (!located) return null;
        const req = webpackReq;
        if (typeof req.e === "function" && located.chunks.length) {
            try {
                await Promise.all(located.chunks.map(id => req.e(Number(id))));
            } catch (e) {
                log("文本互转：宿主依赖 chunk 加载失败", e && e.message);
            }
        }
        try {
            const api = req(Number(located.moduleId));
            if (pickHostApi(api)) {
                hostApi = api;
                log("文本互转：已拉起宿主翻译器模块");
            }
        } catch (e) {
            log("文本互转：翻译器模块实例化失败", e && e.message);
        }
        return hostApi || null;
    })().finally(() => {
        hostApiTask = null;
    });
    return hostApiTask;
}

/** 只取已经在注册表里的单例；缺一个就返回 null */
function useSingletons(table) {
    try {
        const generater = table.s8("blockGenerater");
        const parser = table.s8("blockParser");
        if (!generater || !generater.configOptions || !parser || !parser.configOptions) return null;
        configs = [generater.configOptions, parser.configOptions];
        hookReadPoint(generater, parser);
        log("文本互转：已接入宿主配置");
        return configs;
    } catch (e) {
        return null;
    }
}

/**
 * 在单例「读配置的那一刻」再补登记一次。
 *
 * 这是整个接入点的关键：`BlockParser` / `BlockGenerater` 构造时各自把传入的配置包成
 * `new ly(cfg)` 的私有副本，之后**只读**——宿主每次转文本也只会把
 * `getBcmTranslatorConfigOptions()` 合并进 BlockGenerater，BlockParser 那边再没有任何合并机会。
 * 所以安装期改一次不等于一劳永逸：作品里的积木可能比扩展安装晚进画布，旧版本扩展残留的积木
 * 更是只在画布上才看得见。挂在这两个方法上，等于在真正的读取点把缺的类型补齐，
 * 不用赌加载顺序，也覆盖了宿主后续的任何入口。
 * （两个方法都是实例自有属性、可写，见宿主 `j()` 的 defineProperty writable:true。）
 */
function hookReadPoint(generater, parser) {
    const hook = (target, key) => {
        const original = target[key];
        if (typeof original !== "function" || original.__cuelHooked) return;
        const wrapped = function (...args) {
            try {
                runSweep();
            } catch (e) {
                log("文本互转：读取前补登记失败", e && e.message);
            }
            return original.apply(this, args);
        };
        wrapped.__cuelHooked = true;
        target[key] = wrapped;
    };
    hook(parser, "parse");
    hook(generater, "generateBlockJsons");
}

/**
 * 借宿主自己的初始化函数把两个单例建出来（内部会 new BlockGenerater / BlockParser），
 * 这样改的就是宿主真正在用的对象，而不是自建的两个孤儿实例。
 */
function initWithHostApi(table, api) {
    if (!table.NX("blockGenerater") || !table.NX("blockParser")) {
        try {
            api.initBcmTranslatorBlockOptions();
        } catch (e) {
            log("文本互转：宿主单例暂时建不起来", e && e.message);
            return null;
        }
    }
    return useSingletons(table);
}

/** 同步路径：单例已存在（或翻译器模块已被宿主拉起）时立刻接入 */
function ensureConfigs() {
    if (configs) return configs;
    const table = getRegistry();
    if (!table) return null;
    if (table.NX("blockGenerater") && table.NX("blockParser")) return useSingletons(table);
    const api = getHostApi();
    return api ? initWithHostApi(table, api) : null;
}

let ensureTask = null;

/** 异步路径：按需补齐翻译器模块的依赖再接入；并发调用共用同一次尝试 */
function ensureConfigsAsync() {
    if (configs) return Promise.resolve(configs);
    if (ensureTask) return ensureTask;
    ensureTask = (async () => {
        const table = getRegistry();
        if (!table) return null;
        if (table.NX("blockGenerater") && table.NX("blockParser")) return useSingletons(table);
        const api = getHostApi() || (await loadHostApi());
        return api ? initWithHostApi(table, api) : null;
    })().finally(() => {
        ensureTask = null;
    });
    return ensureTask;
}


// ==================== 积木定义 → 翻译器配置 ====================

/** 宿主的关键字转义：非 [字母/数字/_/$/汉字] 一律变 `_HEX_`（与宿主 hy() 一致） */
const escapeChar = ch => `_${ch.charCodeAt(0).toString(16).toUpperCase()}_`;
const sanitize = text => String(text).replace(/[^a-zA-Z0-9_$\u4e00-\u9fa5]/g, escapeChar);

/** message0 去掉 %1 / %{BKY_xxx} 占位符后剩下的静态文字，就是文本里的关键字 */
const staticText = message => String(message || "").replace(/%\{[^}]*\}/g, "").replace(/%\d+/g, "").replace(/\s+/g, "");

/** args0 可能是数组，也可能是返回数组的函数 */
function readArgs(raw) {
    if (typeof raw === "function") {
        try {
            raw = raw();
        } catch (e) {
            return [];
        }
    }
    return Array.isArray(raw) ? raw : [];
}

/**
 * 一个积木定义可能有多段 message（`message0/args0`、`message1/args1`…，通常用于把语句槽
 * 放到下一行）。文本里只有一行调用，所以把各段静态文字按顺序拼起来、参数也按顺序摊平。
 */
function readMessage(def) {
    const texts = [];
    const args = [];
    for (let index = 0; index < 8; index++) {
        const message = def[`message${index}`];
        const raw = def[`args${index}`];
        if (message === undefined && raw === undefined) {
            if (index === 0) continue;
            break;
        }
        if (typeof message === "string") texts.push(message);
        if (raw !== undefined) args.push(...readArgs(raw));
    }
    return { text: texts.join(""), args };
}

/** 下拉表 → { 取值: 显示文字 }（宿主就是按这个方向建的，反查时取逆） */
function readOptions(arg) {
    let list = arg.options;
    if (!list) return null;
    if (typeof list === "function") {
        try {
            list = list();
        } catch (e) {
            return null;
        }
    }
    // field_neko_dropdown 把真正的生成器塞在 menu_generator_advanced 里
    if (list && typeof list === "object" && !Array.isArray(list) && list.menu_generator_advanced) {
        list = list.menu_generator_advanced;
        if (typeof list === "function") {
            try {
                list = list();
            } catch (e) {
                return null;
            }
        }
    }
    if (!Array.isArray(list)) {
        if (list && typeof list === "object") {
            const map = {};
            for (const key of Object.keys(list)) {
                if (typeof list[key] === "string") map[key] = list[key];
            }
            return Object.keys(map).length ? map : null;
        }
        return null;
    }
    const map = {};
    const collect = items => {
        for (const item of items) {
            if (Array.isArray(item)) {
                if (item.length >= 2) map[String(item[1])] = String(item[0]);
            } else if (item && typeof item === "object") {
                if (item.type === "group" && Array.isArray(item.options)) collect(item.options);
                else if (item.value !== undefined) map[String(item.value)] = String(item.text ?? item.value);
            }
        }
    };
    collect(list);
    return Object.keys(map).length ? map : null;
}

/**
 * 输入类型收敛成宿主认识的三种：宿主只会按 `Boolean` / `String` / 其它(当数字) 建 shadow，
 * 其余 check（例如 Array）退化成文本——连接不上时由宿主丢弃 shadow，至少不会中断整段文本。
 */
function normalizeCheck(check) {
    const list = Array.isArray(check) ? check : check === undefined || check === null ? [] : [check];
    if (list.includes("Boolean")) return "Boolean";
    if (list.includes("String") || list.includes("Array")) return "String";
    if (!list.length) return "String";
    return "Number";
}

/** 单个 args0 项 → 翻译器里的参数描述；返回 null 表示这个占位符不进文本 */
function toArgSpec(arg) {
    if (!arg || typeof arg !== "object") return null;
    if (arg.type === "input_statement") return { type: "input_statement", name: arg.name || "DO" };
    if (arg.type === "input_value") {
        // 事件积木的参数槽在 install.js 里写成 `check: "undefined"`（宿主不认的占位类型），
        // 任何带类型的积木都连不上去，文本里给了也会在贴回时被丢弃，所以干脆不进文本。
        if (arg.check === "undefined") return null;
        const check = normalizeCheck(arg.check);
        const spec = { type: "input_value", name: arg.name || "VALUE", check };
        // 默认值让两个方向都能还原「用户没连积木时的字面量」
        if (arg.value !== undefined && arg.value !== null && arg.value !== "" && check !== "Boolean") {
            spec.defaultValue =
                check === "Number"
                    ? { type: "math_number", is_shadow: true, fields: { NUM: String(arg.value) }, is_output: true }
                    : { type: "text", is_shadow: true, fields: { TEXT: String(arg.value) }, is_output: true };
        }
        return spec;
    }
    if (arg.type === "field_colour") return { type: "input_field", name: arg.name || "colour" };
    const options = readOptions(arg);
    if (options) return { type: "input_field", name: arg.name || "NAME", options };
    if (TEXT_FIELD_TYPES.has(arg.type)) {
        const fallback = arg.type === "field_number" || arg.type === "field_angle" ? "NUM" : "TEXT";
        return { type: "input_field", name: arg.name || fallback };
    }
    // 图标、标签、勾选框等不进文本：位置对不上也能回来，只是用积木自己的默认值
    return null;
}

/** 参数名去重：宿主按 name 回填输入 / 字段，重名会互相覆盖 */
function dedupeNames(args) {
    const used = new Set();
    for (const spec of args) {
        let name = spec.name;
        let index = 2;
        while (used.has(name)) name = `${spec.name}${index++}`;
        used.add(name);
        spec.name = name;
    }
    return args;
}

/**
 * 文本模板：`knText` 可以覆盖积木在文本里的样子。
 * 模板里的 `%1`…`%N` 对应 `args0` 的顺序（图标之类的字段也占一个位置，与 `message0` 一致），
 * 没有占位符就表示这个积木在文本里不带参数。
 */
function blockTemplate(def, message) {
    return typeof def.knText === "string" && def.knText.trim() ? def.knText : message.text;
}

/** 按模板里的占位符顺序挑参数（可重排、可省略；重复占位符只取一次） */
function pickArgs(template, args) {
    const picked = [];
    const used = new Set();
    for (const match of template.matchAll(/%(\d+)/g)) {
        const index = Number(match[1]);
        if (used.has(index)) continue;
        const arg = args[index - 1];
        if (!arg) continue;
        used.add(index);
        picked.push(arg);
    }
    return picked;
}

/** 扩展的文本前缀：`knTextPrefix` 优先，未写就用扩展 type；显式给空串表示不加前缀 */
function knTextPrefixOf(ext) {
    const prefix = typeof ext.knTextPrefix === "string" ? ext.knTextPrefix : ext.type;
    return sanitize(prefix);
}

/**
 * 纯函数：把扩展的积木定义转成翻译器条目（不碰宿主，便于单测）。
 *
 * 条目结构对齐宿主内置配置：
 *   entries        ：关键字 → { type, args }
 *   chineseNameDict：关键字 → 积木 type（与宿主同方向：`{"摄像_开摄像头": "open_hide_camera"}`）
 *   returnValues   ：返回值积木（会作为表达式出现在文本里）
 * @param {object} ext 扩展对象（读 type / knTextPrefix / _blocks）
 * @param {(name: string) => boolean} [exists] 关键字是否已被占用
 */
export function buildExtEntries(ext, exists = () => false) {
    const entries = {};
    const chineseNameDict = {};
    const returnValues = [];
    const names = [];
    const types = [];
    const prefix = knTextPrefixOf(ext);
    const defs = ext && Array.isArray(ext._blocks) ? ext._blocks : [];
    for (const def of defs) {
        if (!def || typeof def.type !== "string" || !def.type) continue;
        let keyword;
        let args;
        try {
            const message = readMessage(def);
            const template = blockTemplate(def, message);
            // 关键字：文本前缀 + 模板的静态文字，同扩展内重名时补序号
            const name = staticText(template) || def.type;
            const base = sanitize(prefix ? `${prefix}_${name}` : name) || sanitize(def.type);
            keyword = base;
            // JS 标识符不能以数字开头，否则粘回去时连语法解析都过不了
            if (/^\d/.test(keyword)) keyword = `_${keyword}`;
            let index = 2;
            while (exists(keyword) || entries[keyword]) keyword = `${base}_${index++}`;
            // 自定义模板按占位符挑参数；没写模板时沿用 message 的全部参数（与宿主内置积木一致）
            const rawArgs = typeof def.knText === "string" && def.knText.trim() ? pickArgs(template, message.args) : message.args;
            args = dedupeNames(rawArgs.map(toArgSpec).filter(Boolean));
        } catch (e) {
            log("文本互转：跳过无法转换的积木", def.type, e);
            continue;
        }
        entries[keyword] = { type: def.type, args };
        chineseNameDict[keyword] = def.type;
        if (def.output !== undefined) returnValues.push(def.type);
        names.push(keyword);
        types.push(def.type);
    }
    return { entries, chineseNameDict, returnValues, names, types };
}

// ==================== 注入 / 回滚 ====================

/** 归属：extType -> { names, types }；没有主的扩展积木记在 __orphan__（永不撤除） */
const ORPHAN_KEY = "__orphan__";
const records = new Map();

function dropEntries(config, record) {
    if (!record) return;
    for (const name of record.names) {
        delete config.blocksOptions[name];
        delete config.chineseNameDict[name];
    }
    for (const type of record.types) delete config.extensionDict[type];
    if (Array.isArray(config.returnValues)) config.returnValues = config.returnValues.filter(type => !record.types.includes(type));
    if (Array.isArray(config.topBlocks)) config.topBlocks = config.topBlocks.filter(type => !record.types.includes(type));
}

/** 把一批条目合并进一份 configOptions，并记账（卸载 / 覆盖安装时按记录回滚） */
function mergeEntries(config, built, ownerKey, displayName) {
    if (!built.types.length) return;
    Object.assign(config.blocksOptions, built.entries);
    Object.assign(config.chineseNameDict, built.chineseNameDict);
    // 只登记返回值积木。顶层「帽子」积木刻意不进 topBlocks：宿主会把 topBlocks 里积木的
    // next 折进 DO 语句槽，而扩展事件积木没有这个槽，折过去会丢掉整段积木体。
    for (const type of built.returnValues) {
        if (Array.isArray(config.returnValues) && !config.returnValues.includes(type)) config.returnValues.push(type);
    }
    // extensionDict 按「积木 type」记账，值是这段文本用到的扩展（宿主内置填的是工具箱名）
    for (const type of built.types) config.extensionDict[type] = displayName;
    const record = records.get(ownerKey) || { names: [], types: [] };
    for (const name of built.names) if (!record.names.includes(name)) record.names.push(name);
    for (const type of built.types) if (!record.types.includes(type)) record.types.push(type);
    records.set(ownerKey, record);
}

function applyExt(config, ext) {
    // 覆盖安装时先撤掉上一轮的条目，保证重新生成的关键字与上次一致（同一扩展的旧文本仍然可用）
    dropEntries(config, records.get(ext.type));
    records.delete(ext.type);
    const built = buildExtEntries(ext, name => !!config.blocksOptions[name]);
    mergeEntries(config, built, ext.type, ext.type);
    if (built.types.length) log("文本互转：扩展积木已接入", ext.type, built.types.length);
}

// ---------- 补登记：画布上还有、但没随安装进表的扩展积木 ----------
//
// 光按 ext._blocks 登记不够，实际会遇到两种漏网的：
//   1. 作品里留着旧版本扩展的积木（当前扩展已经删掉那个方法）——最常见；
//   2. 扩展作者自己手写 Blockly.Blocks[type]，没走 methods/events 声明。
// 漏一个，宿主转文本就整段抛「<type> 属于未知指令」，所以这里扫一遍积木注册表补上。

/** 积木 type → 已安装的扩展 type（`ext_<extType>_<method>`，extType 本身可能带下划线，只能前缀匹配） */
function ownerOfBlockType(type) {
    for (const key of Object.keys(exts)) {
        if (type.startsWith(`ext_${key}_`)) return key;
    }
    return null;
}

/** 没有积木定义可用时的关键字文字：把 `ext_<owner>_` 前缀去掉，剩下的方法名当关键字 */
function fallbackText(owner, type) {
    const prefix = owner ? `ext_${owner}_` : "ext_";
    return type.startsWith(prefix) ? type.slice(prefix.length) : type;
}

/**
 * 把「还不在配置里」的扩展积木补登记进去（导出以便单测）。
 * 两个来源：积木注册表（有定义就能带上参数）+ 画布上真实出现的积木（旧版本残留、
 * 定义已随扩展删除的，只能退化成无参）。只处理 `ext_` 开头的类型，内置积木不受影响。
 * @param {object} config 一份 configOptions
 */
export function sweepExtBlocks(config) {
    const registered = window.Blockly && window.Blockly.Blocks;
    const workspace = window.Blockly && window.Blockly.mainWorkspace;
    const groups = new Map();
    const add = (type, def) => {
        const key = ownerOfBlockType(type) || ORPHAN_KEY;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(def);
    };
    for (const type of Object.keys(registered || {})) {
        if (!type.startsWith("ext_") || config.extensionDict[type]) continue;
        const owner = ownerOfBlockType(type);
        let def;
        try {
            def = getBlockDefine(type);
        } catch (e) {
            def = undefined;
        }
        // 不是 jsonInit 式定义（拿不到定义）时退化成无参调用：值会丢，但整段文本不会中断
        if (!def || def.type !== type) def = { type, message0: fallbackText(owner, type) };
        add(type, def);
    }
    // 画布上真实出现的类型：注册表里未必有（旧作品残留的积木），同样要能转出文本
    let blocks = [];
    try {
        blocks = workspace && typeof workspace.get_all_blocks === "function" ? workspace.get_all_blocks() : [];
    } catch (e) {
        blocks = [];
    }
    for (const block of blocks) {
        const type = block && block.type;
        if (typeof type !== "string" || !type.startsWith("ext_") || config.extensionDict[type]) continue;
        add(type, { type, message0: fallbackText(ownerOfBlockType(type), type) });
    }
    for (const [key, defs] of groups) {
        const displayName = key === ORPHAN_KEY ? "ext" : key;
        const built = buildExtEntries({ type: displayName, _blocks: defs }, name => !!config.blocksOptions[name]);
        mergeEntries(config, built, key, displayName);
        log("文本互转：补登记画布/注册表里的扩展积木", key, built.types.length);
    }
}

/** 对已接入的每个单例配置做一次补登记（缺的才处理，重复调用只是扫一遍注册表） */
function runSweep() {
    if (!configs) return;
    for (const config of configs) {
        try {
            sweepExtBlocks(config);
        } catch (e) {
            log("文本互转：补登记失败", e && e.message);
        }
    }
}

/** 把攒下的扩展挨个注入；宿主没就绪就返回 false，交给重试 */
function applyPending() {
    if (!isEnv(ENV.KN, ENV.KN_PLAYER)) return true;
    if (!pending.size) return true;
    const target = ensureConfigs();
    if (!target) return false;
    for (const extType of [...pending]) {
        const ext = exts[extType];
        if (!ext) {
            pending.delete(extType);
            continue;
        }
        try {
            for (const config of target) applyExt(config, ext);
        } catch (e) {
            error("文本互转：注入失败", extType, e);
        }
        pending.delete(extType);
    }
    runSweep();
    return true;
}

function scheduleRetry() {
    if (retryTimer || retries >= RETRY_LIMIT) return;
    retryTimer = setTimeout(() => {
        retryTimer = 0;
        retries++;
        if (applyPending()) return;
        // 同步路径仍不通时再走一次异步补齐：宿主可能刚把依赖 chunk 拉完 / 刚初始化完 Bcm
        ensureConfigsAsync().then(ready => {
            if (ready && applyPending()) return;
            scheduleRetry();
        });
    }, RETRY_INTERVAL);
}

// ==================== 对外接口 ====================

/**
 * 扩展安装完成后调用：把它的积木适配进 KN 的文本互转。
 * @param {object} ext 已注册的扩展对象（含 _blocks）
 */
export function registerExtBlockText(ext) {
    if (!isEnv(ENV.KN, ENV.KN_PLAYER)) return;
    if (!ext || typeof ext.type !== "string" || !Array.isArray(ext._blocks)) return;
    pending.add(ext.type);
    retries = 0;
    // 安装期先注一遍：这样宿主即便在我们挂上读取钩子之前就转文本，也已经能认出扩展积木。
    // 画布上还没出现的积木交给 hookReadPoint 在读配置时补。
    if (applyPending()) return;
    log("文本互转：宿主尚未就绪，按需拉起翻译器模块");
    ensureConfigsAsync().then(ready => {
        if (ready && applyPending()) return;
        // 翻译器建不起来通常是宿主还没初始化完（Bcm / Blink 未就绪），交给重试
        scheduleRetry();
    });
}

/**
 * 扩展卸载后调用：撤掉它带来的关键字。已经画在画布上的旧积木再复制文本会退回占位积木。
 * @param {string} extType 扩展 type
 */
export function unregisterExtBlockText(extType) {
    if (!isEnv(ENV.KN, ENV.KN_PLAYER)) return;
    pending.delete(extType);
    const record = records.get(extType);
    if (!record) return;
    if (configs) for (const config of configs) dropEntries(config, record);
    records.delete(extType);
    log("文本互转：扩展积木已撤出", extType);
}
