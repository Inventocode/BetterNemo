// 作品配置：配置项 schema（JS 可配置）、当前作品配置状态、持久化读写与运行时应用。
//
// - 配置项统一在 WORK_CONFIG_SCHEMA 中声明，UI（src/ui/work-config.js）按 schema 自动渲染；
// - 保存/加载时以顶层 CUE_CONFIG 字段写进作品数据（Nemo 原生端在 BN_WORK_EXT_DATA 标签内）；
// - 带 runtimeKey 的开关+数字配置会写入
//   heart.runtime_manager.run_mgr.config.config[runtimeKey]（并触发配置更新事件）。

import { log, error, isPlayer } from "../core/utils.js";
import { heart } from "../core/store.js";
import { adapter } from "../adapters/index.js";

/** 作品数据里的配置字段名（与 CUE 扩展数据并列，向后兼容没有该字段的旧作品） */
export const WORK_CONFIG_KEY = "CUE_CONFIG";

/**
 * 作品配置 schema（按分组展示）。
 *
 * item 字段：
 *   - key: 配置键
 *   - type: "switch"（开关，值 boolean）| "switch-number"（开关 + 数字输入，值 { enabled, value }）
 *   - label: 显示文案
 *   - default: 开关默认值（默认 false）
 *   - value: switch-number 的默认数值（默认 300）
 *   - min / max / step: switch-number 数值约束
 *   - runtimeKey: 启用时写入 run_mgr.config.config 的键名
 *
 * 需要扩展配置时，在对应分组的 items 里追加声明即可，UI 与保存/加载自动适配。
 */
export const WORK_CONFIG_SCHEMA = [
    {
        key: "share",
        title: "分享",
        items: [
            { key: "autoRun", type: "switch", label: "自动运行", default: false },
            { key: "hideUpdateLog", type: "switch", label: "隐藏CUEL更新日志", default: false },
        ],
    },
    {
        key: "runtime",
        title: "运行",
        items: [
            {
                key: "cloneLimit",
                type: "switch-number",
                label: "自定义角色克隆数量限制",
                default: false,
                value: 300,
                min: 1,
                max: 1000000,
                step: 1,
                runtimeKey: "per_entity_clone_limit",
            },
            {
                key: "clonePerFrameLimit",
                type: "switch-number",
                label: "自定义每帧克隆数量限制",
                default: false,
                value: 300,
                min: 1,
                max: 1000000,
                step: 1,
                runtimeKey: "entity_max_clones_per_frame",
            },
        ],
    },
];

/** 所有配置项的扁平列表 */
function getConfigItems() {
    const items = [];
    for (const section of WORK_CONFIG_SCHEMA) {
        for (const item of section.items || []) items.push(item);
    }
    return items;
}

function findConfigItem(key) {
    return getConfigItems().find(item => item.key === key);
}

function clampNumber(raw, item) {
    let n = Number(raw);
    if (!Number.isFinite(n)) n = Number(item.value ?? 300);
    n = Math.round(n);
    if (typeof item.min === "number") n = Math.max(item.min, n);
    if (typeof item.max === "number") n = Math.min(item.max, n);
    return n;
}

function defaultItemValue(item) {
    if (item.type === "switch-number") {
        return {
            enabled: !!item.default,
            value: clampNumber(item.value ?? 300, item),
        };
    }
    return !!item.default;
}

function normalizeItemValue(item, raw) {
    if (item.type === "switch-number") {
        if (raw && typeof raw === "object") {
            return {
                enabled: !!raw.enabled,
                value: clampNumber(raw.value ?? item.value ?? 300, item),
            };
        }
        if (typeof raw === "number") return { enabled: true, value: clampNumber(raw, item) };
        if (typeof raw === "boolean") return { enabled: raw, value: clampNumber(item.value ?? 300, item) };
        return defaultItemValue(item);
    }
    if (typeof raw === "boolean") return raw;
    if (raw === 0 || raw === 1) return !!raw;
    return !!item.default;
}

/** 生成默认配置 */
export function createDefaultWorkConfig() {
    const config = {};
    for (const item of getConfigItems()) config[item.key] = defaultItemValue(item);
    return config;
}

/** 把任意作品数据里的配置对象规范化成当前 schema 的结构（保留未知字段以兼容更新版本的作品） */
export function normalizeWorkConfig(raw) {
    const config = createDefaultWorkConfig();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return config;
    for (const key of Object.keys(raw)) {
        const item = findConfigItem(key);
        if (item) config[key] = normalizeItemValue(item, raw[key]);
        else config[key] = raw[key];
    }
    return config;
}

let currentConfig = createDefaultWorkConfig();

/** 当前作品配置（只读；修改请走 setWorkConfigItem / loadWorkConfig / resetWorkConfig） */
export function getWorkConfig() {
    return currentConfig;
}

/** 读取单个配置项的值 */
export function getWorkConfigValue(key) {
    return currentConfig[key];
}

/**
 * 配置项是否开启（boolean 项直接返回；switch-number 项返回 enabled）。
 * @param {string} key
 * @returns {boolean}
 */
export function isWorkConfigEnabled(key) {
    const value = currentConfig[key];
    if (value && typeof value === "object") return !!value.enabled;
    return !!value;
}

/** 与默认配置比较：返回可写入作品数据的对象；全为默认值时返回 null */
export function getSerializableWorkConfig() {
    const defaults = createDefaultWorkConfig();
    const items = getConfigItems();
    const out = {};
    let changed = false;
    for (const item of items) {
        const value = normalizeItemValue(item, currentConfig[item.key]);
        out[item.key] = value;
        if (JSON.stringify(value) !== JSON.stringify(defaults[item.key])) changed = true;
    }
    for (const key of Object.keys(currentConfig)) {
        if (items.some(item => item.key === key)) continue;
        out[key] = currentConfig[key];
        changed = true;
    }
    return changed ? JSON.parse(JSON.stringify(out)) : null;
}

// ==================== 运行时应用 ====================

/** 每个 run_mgr 首次被改写前的原始运行时配置，用于关闭开关时还原 */
const runtimeOriginals = new WeakMap();

function getRuntimeManager() {
    try {
        if (!heart) return null;
        return heart.runtime_manager || heart.get_runtime_manager?.() || null;
    } catch (e) {
        return null;
    }
}

/**
 * 把开启的运行时配置项写入 run_mgr.config.config。
 * 同时调用 config.set（如果存在）触发 config_updated，让 runtime_data / run_mgr 的缓存同步更新。
 * @returns {boolean} 运行时配置对象是否已就绪
 */
export function applyRuntimeConfig() {
    const rm = getRuntimeManager();
    const runMgr = rm?.run_mgr;
    const configApi = runMgr?.config;
    const target = configApi?.config;
    if (!runMgr || !configApi || !target || typeof target !== "object") return false;

    let originals = runtimeOriginals.get(runMgr);
    if (!originals) {
        originals = Object.create(null);
        runtimeOriginals.set(runMgr, originals);
    }

    const updates = {};
    let changed = false;
    for (const item of getConfigItems()) {
        if (item.type !== "switch-number" || !item.runtimeKey) continue;
        const key = item.runtimeKey;
        if (!(key in originals)) originals[key] = target[key];
        const value = currentConfig[item.key];
        const desired = value?.enabled ? clampNumber(value.value, item) : originals[key];
        if (desired === undefined) continue;
        if (target[key] !== desired) {
            updates[key] = desired;
            changed = true;
        }
    }
    if (!changed) return true;

    try {
        // 先直接写入 config.config（宿主直接读该对象时立刻生效）
        for (const key of Object.keys(updates)) target[key] = updates[key];
        if (typeof configApi.set === "function") {
            // 再走 config.set，合并其它字段并发送 config_updated
            configApi.set(updates);
        } else {
            const eventBus = runMgr.event_bus || rm.event_bus || heart?.get_event_bus?.();
            eventBus?.system?.config_updated?.send?.();
        }
        log("应用作品运行配置", updates);
    } catch (e) {
        error("应用作品运行配置失败", e);
    }
    return true;
}

let runtimeWatchTimer = null;

/** 启动运行时配置监听（合中心跳 / 运行时还没创建 config 时自动重试） */
export function initWorkConfig() {
    if (runtimeWatchTimer) return;
    runtimeWatchTimer = setInterval(() => {
        applyRuntimeConfig();
    }, 500);
    applyRuntimeConfig();
}

// ==================== 自动运行 ====================

let autoRunPhase = "idle"; // idle | pending | fired
let autoRunHeld = false;
let autoRunTimer = null;

function isWorkRunning() {
    try {
        if (!heart) return false;
        const data = heart.runtime_data || heart.get_runtime_data?.();
        if (!data) return false;
        if (typeof data.is_running === "function") return !!data.is_running();
        if (typeof data.run_status === "number") return data.run_status === 0;
        if (typeof data.run_status === "boolean") return data.run_status;
    } catch (e) {}
    return false;
}

/** 是否处于播放器环境（自动运行只在播放器生效，编辑器不自动触发运行） */
function isPlayerMode() {
    if (isPlayer()) return true;
    // Nemo App 原生播放器仍是 bn 环境，但 URL 带 player 参数
    try {
        if (typeof BetterNemoVersion !== "undefined" && new URLSearchParams(location.search).get("player")) return true;
    } catch (e) {}
    return false;
}

function cancelAutoRunTimer() {
    if (autoRunTimer) {
        clearTimeout(autoRunTimer);
        autoRunTimer = null;
    }
}

/** 自动运行被延后（播放器等用户确认扩展信任后再恢复） */
export function holdWorkAutoRun() {
    autoRunHeld = true;
    cancelAutoRunTimer();
    if (autoRunPhase === "pending") autoRunPhase = "idle";
}

/** 恢复自动运行（扩展安装完成 / 信任确认后调用） */
export function resumeWorkAutoRun() {
    if (!autoRunHeld) return;
    autoRunHeld = false;
    scheduleAutoRun();
}

function scheduleAutoRun() {
    // 自动运行只在播放器生效
    if (!isPlayerMode()) {
        cancelAutoRunTimer();
        if (autoRunPhase === "pending") autoRunPhase = "idle";
        return;
    }
    if (!isWorkConfigEnabled("autoRun") || autoRunHeld) {
        if (!isWorkConfigEnabled("autoRun")) {
            cancelAutoRunTimer();
            if (autoRunPhase === "pending") autoRunPhase = "idle";
        }
        return;
    }
    if (autoRunPhase === "pending" || autoRunPhase === "fired") return;
    if (isWorkRunning()) {
        autoRunPhase = "fired";
        return;
    }
    autoRunPhase = "pending";
    const startAt = Date.now();
    const deadline = Date.now() + 20000;
    const tryOnce = () => {
        autoRunTimer = null;
        if (!isWorkConfigEnabled("autoRun") || autoRunHeld) {
            if (!autoRunHeld) autoRunPhase = "idle";
            else autoRunPhase = "idle";
            return;
        }
        if (isWorkRunning()) {
            autoRunPhase = "fired";
            return;
        }
        if (Date.now() < startAt) {
            autoRunTimer = setTimeout(tryOnce, 100);
            return;
        }
        let triggered = false;
        try {
            triggered = !!adapter.autoRun?.();
        } catch (e) {
            error("自动运行失败", e);
        }
        if (triggered) {
            autoRunPhase = "fired";
            return;
        }
        if (Date.now() > deadline) {
            autoRunPhase = "idle";
            return;
        }
        autoRunTimer = setTimeout(tryOnce, 200);
    };
    tryOnce();
}

// ==================== 更新日志 / 配置更新 ====================

function dismissUpdateDialogIfHidden() {
    if (!isWorkConfigEnabled("hideUpdateLog")) return;
    try {
        document.querySelectorAll(".cuel-update-dialog").forEach(el => el.remove());
    } catch (e) {}
}

/** 应用当前配置：运行时克隆限制、隐藏更新日志、自动运行 */
export function applyWorkConfig() {
    initWorkConfig();
    applyRuntimeConfig();
    dismissUpdateDialogIfHidden();
    if (isWorkConfigEnabled("autoRun")) {
        scheduleAutoRun();
    } else if (autoRunPhase === "pending") {
        cancelAutoRunTimer();
        autoRunPhase = "idle";
    }
}

/**
 * 从作品数据加载配置。
 * @param {any} raw 作品数据里的 CUE_CONFIG
 * @param {{ holdAutoRun?: boolean }} [options]
 */
export function loadWorkConfig(raw, options = {}) {
    currentConfig = normalizeWorkConfig(raw);
    autoRunPhase = "idle";
    cancelAutoRunTimer();
    autoRunHeld = !!options.holdAutoRun;
    log("作品配置已加载", currentConfig);
    applyWorkConfig();
}

/** 修改单个配置项并立即应用（编辑器配置弹窗使用） */
export function setWorkConfigItem(key, value) {
    const item = findConfigItem(key);
    if (!item) return;
    const next = normalizeItemValue(item, value);
    currentConfig = { ...currentConfig, [key]: next };
    applyWorkConfig();
}

/** 恢复默认配置并立即应用 */
export function resetWorkConfig() {
    currentConfig = createDefaultWorkConfig();
    autoRunPhase = "idle";
    cancelAutoRunTimer();
    applyWorkConfig();
}
