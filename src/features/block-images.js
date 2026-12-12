// 积木缩略图。
//
// 主路径：直接在主工作区建一个临时积木，把它渲染好的 svg_group 克隆出来内联显示。
//   - 同步、矢量、清晰，不需要 canvas / dataURL；
//   - 图标类积木里的 <image xlink:href> 与页内 defs / CSS 直接可用（同一文档）；
//   - 建块与销毁在同一个任务里完成，浏览器没机会绘制，不会闪现。
// 兜底：宿主导出的 block_type_to_image（与「积木可见性配置」同一套 PNG 实现），
//   仅在自渲染拿不到 svg_group / bbox 时使用。

import { error, log } from "../core/utils.js";
import { createBlock } from "./block-factory.js";
import { webpackReq } from "../core/store.js";
import { scanCachedModules, probeFactories } from "../core/probe.js";

const SVG_NS = "http://www.w3.org/2000/svg";

/** type -> { svg, tall } | { data_url, tall } | null */
const thumbCache = new Map();
/** type -> Promise */
const pending = new Map();
const failed = new Set();
/** 串行队列：宿主实现会 disable/enable 全局 Blink 事件，不适合并发 */
let queue = Promise.resolve();
let hostImageFn;

const STYLE_PROPS = [
    "fill",
    "fill-opacity",
    "fill-rule",
    "stroke",
    "stroke-width",
    "stroke-opacity",
    "opacity",
    "visibility",
    "font-family",
    "font-size",
    "font-weight",
    "font-style",
    "letter-spacing",
    "text-anchor",
    "dominant-baseline",
];

/** 把源元素的计算样式写进克隆体，避免脱离宿主 CSS 作用域后丢色 */
function inlineComputedStyles(source, clone) {
    const sources = [source].concat(Array.from(source.querySelectorAll("*")));
    const clones = [clone].concat(Array.from(clone.querySelectorAll("*")));
    const count = Math.min(sources.length, clones.length);
    for (let i = 0; i < count; i++) {
        const target = clones[i];
        if (!target || !target.style) continue;
        let computed;
        try {
            computed = getComputedStyle(sources[i]);
        } catch (e) {
            continue;
        }
        if (!computed) continue;
        for (const prop of STYLE_PROPS) {
            const value = computed.getPropertyValue(prop);
            if (value) target.style.setProperty(prop, value);
        }
    }
}

/** 自行渲染：返回 { svg, width, height, tall } 或 null */
function renderSvg(workspace, type, fields) {
    const Blockly = window.Blockly;
    if (!workspace) return null;
    const events = Blockly && Blockly.events;
    let block;
    let eventsDisabled = false;
    try {
        if (events && typeof events.disable === "function") {
            events.disable();
            eventsDisabled = true;
        }
    } catch (e) {}
    try {
        block = createBlock(workspace, type, fields);
        if (!block) return null;
        const group =
            block.svg_group ||
            (typeof block.get_svg_root === "function" ? block.get_svg_root() : null) ||
            (typeof block.getSvgRoot === "function" ? block.getSvgRoot() : null);
        if (!group || typeof group.getBBox !== "function") {
            log("积木没有可用的 svg_group，改走宿主导出", type);
            return null;
        }
        let box = null;
        try {
            box = group.getBBox();
        } catch (e) {
            box = null;
        }
        // 元素还没挂到文档里时 getBBox 会失效，退回宿主给的尺寸
        if ((!box || !box.width || !box.height) && typeof block.get_height_width === "function") {
            const size = block.get_height_width();
            if (size && size.width && size.height) box = { x: 0, y: 0, width: size.width, height: size.height };
        }
        if (!box || !box.width || !box.height) {
            log("积木 bbox 为空，改走宿主导出", type);
            return null;
        }
        const pad = 4;
        const width = box.width + pad * 2;
        const height = box.height + pad * 2;
        const clone = group.cloneNode(true);
        inlineComputedStyles(group, clone);
        clone.removeAttribute("transform");
        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("viewBox", `${box.x - pad} ${box.y - pad} ${width} ${height}`);
        svg.setAttribute("width", String(Math.ceil(width)));
        svg.setAttribute("height", String(Math.ceil(height)));
        // 窄高积木（C 型）用 slice 裁出顶部一块放大，否则整张缩进 36px 会变成细条
        const tall = height > width * 1.5;
        svg.setAttribute("preserveAspectRatio", tall ? "xMinYMin slice" : "xMinYMin meet");
        svg.setAttribute("aria-hidden", "true");
        svg.style.pointerEvents = "none";
        svg.appendChild(clone);
        return { svg, width, height, tall };
    } catch (e) {
        error("自渲染积木缩略图失败", type, e);
        return null;
    } finally {
        try {
            if (block && typeof block.dispose === "function") block.dispose(false, false);
        } catch (e) {}
        try {
            if (eventsDisabled) events.enable();
        } catch (e) {}
    }
}

/** 找宿主的 block_type_to_image；找不到返回 undefined */
function resolveHostImageFn() {
    if (hostImageFn) return hostImageFn;
    const bridge = window.nemo_plugin_bridge;
    if (bridge && typeof bridge.block_type_to_image === "function") {
        hostImageFn = options => bridge.block_type_to_image(options);
        return hostImageFn;
    }
    const pick = exportsValue => {
        if (exportsValue && typeof exportsValue.block_type_to_image === "function") return exportsValue;
        return undefined;
    };
    let mod = webpackReq ? scanCachedModules(webpackReq, pick) : undefined;
    if (!mod) {
        // 兜底：只实例化源码里出现该函数名的模块（workspace_image 这类纯工具模块）
        mod = probeFactories(webpackReq, {
            sourceMatch: source => source.includes("block_type_to_image"),
            visit: pick,
        });
    }
    if (mod) hostImageFn = options => mod.block_type_to_image(options);
    return hostImageFn;
}

/** 宿主的实现在失败路径上不会走到 Blink.events.enable()，这里补一刀 */
function restoreBlinkEvents() {
    try {
        if (window.Blockly && window.Blockly.events) window.Blockly.events.enable();
    } catch (e) {}
}

async function exportPng(type) {
    const fn = resolveHostImageFn();
    if (!fn) return null;
    try {
        const result = await fn({ block_type: type });
        if (result && typeof result.data_url === "string") return result;
        log("宿主导出积木图片返回异常", type, result);
        return null;
    } catch (e) {
        error("宿主导出积木图片失败", type, e);
        restoreBlinkEvents();
        failed.add(type);
        return null;
    }
}

/**
 * 取某个积木的缩略图（自渲染 SVG 优先，宿主导出 PNG 兜底）。
 * @param {*} workspace Blockly 主工作区
 * @param {string} type 积木类型
 * @returns {Promise<{svg?: SVGElement, data_url?: string, tall: boolean}|null>}
 */
export function getBlockThumb(workspace, type, fields) {
    const key = fields ? `${type}|${JSON.stringify(fields)}` : type;
    if (thumbCache.has(key)) return Promise.resolve(thumbCache.get(key));
    if (pending.has(key)) return pending.get(key);
    const task = queue.then(async () => {
        let value = null;
        const rendered = renderSvg(workspace, type, fields);
        if (rendered) {
            value = { svg: rendered.svg, tall: rendered.tall };
        } else if (!failed.has(type)) {
            const png = await exportPng(type);
            if (png) value = { data_url: png.data_url, tall: png.height > png.width * 1.5 };
        }
        thumbCache.set(key, value);
        pending.delete(key);
        return value;
    });
    queue = task.catch(() => {});
    pending.set(key, task);
    return task;
}
