// 通用工具：日志、类型判断、颜色转换、DOM 辅助、异步等待、本地存储。

import { SCRIPT_NAME, env } from "./env.js";

// ---------- 日志 ----------
export function log(...args) {
    console.log(`[${SCRIPT_NAME}]`, ...args);
}
export function error(...args) {
    console.error(`[${SCRIPT_NAME}]`, ...args);
}

// ---------- 类型判断 ----------
export function isRecord(value) {
    return typeof value === "object" && value !== null;
}

// ---------- 颜色 ----------
export function hexToRgb(hex) {
    hex = hex.replace("#", "");
    if (hex.length === 3) {
        hex = hex.split("").map(c => c + c).join("");
    }
    return {
        r: parseInt(hex.substr(0, 2), 16),
        g: parseInt(hex.substr(2, 2), 16),
        b: parseInt(hex.substr(4, 2), 16),
    };
}
export function rgbToHex(rgb) {
    const toHex = c => {
        const hex = Math.max(0, Math.min(255, Math.round(c))).toString(16);
        return hex.length === 1 ? "0" + hex : hex;
    };
    return "#" + toHex(rgb.r) + toHex(rgb.g) + toHex(rgb.b);
}
export function darkenColor(hex, darkenPercent = 20) {
    const rgb = hexToRgb(hex);
    const factor = 1 - darkenPercent / 100;
    return rgbToHex({ r: rgb.r * factor, g: rgb.g * factor, b: rgb.b * factor });
}

// ---------- DOM 辅助 ----------
export function htmlEncode(html) {
    const temp = document.createElement("div");
    temp.textContent != null ? (temp.textContent = html) : (temp.innerText = html);
    const output = temp.innerHTML;
    return output;
}
export function textToXml(text) {
    return new DOMParser().parseFromString(text, "text/xml").childNodes[0];
}
export function textToHtml(text) {
    const template = document.createElement("template");
    template.innerHTML = text;
    return template.content;
}
const pendingStyles = [];
let styleFlushBound = false;
function flushPendingStyles() {
    while (pendingStyles.length) addStyle(pendingStyles.shift());
}
function addStyleNow(style) {
    const existing = document.getElementById(SCRIPT_NAME + "-style");
    if (existing) {
        existing.textContent += style;
    } else {
        const styleElement = document.createElement("style");
        styleElement.textContent = style;
        styleElement.id = SCRIPT_NAME + "-style";
        document.head.appendChild(styleElement);
    }
}
/**
 * 注入样式。脚本支持 document-start 注入时 document.head 可能还不存在，
 * 这里先把样式排队，等 DOM 就绪后再一次性写入。
 */
export function addStyle(style) {
    if (!document.head) {
        pendingStyles.push(style);
        if (!styleFlushBound) {
            styleFlushBound = true;
            document.addEventListener("DOMContentLoaded", flushPendingStyles, { once: true });
        }
        return;
    }
    addStyleNow(style);
}
export function loadScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}
export function loadStyle(src) {
    return new Promise((resolve, reject) => {
        const style = document.createElement("link");
        style.rel = "stylesheet";
        style.type = "text/css";
        style.classList.add("bn-theme");
        style.href = src;
        style.onload = resolve;
        style.onerror = reject;
        document.head.appendChild(style);
    });
}

// ---------- 本地存储 ----------
export class Storage {
    constructor(namespace) {
        this.namespace = namespace;
        this.storage = this.getAll() || {};
    }
    getAll() {
        const data = localStorage.getItem(this.namespace);
        try {
            return data ? JSON.parse(data) : {};
        } catch (e) {
            error("解析存储数据失败:", e);
            return {};
        }
    }
    save(data) {
        localStorage.setItem(this.namespace, JSON.stringify(data));
    }
    get(id) {
        if (!this.storage[id]) return null;
        return this.storage[id];
    }
    set(id, value) {
        this.storage[id] = value;
        this.save(this.storage);
    }
    remove(id) {
        delete this.storage[id];
        this.save(this.storage);
    }
    clear() {
        this.storage = {};
        localStorage.removeItem(this.namespace);
    }
}
export const storage = new Storage(SCRIPT_NAME);

// ---------- 异步等待辅助 ----------
export async function getBlockly() {
    while (!window.Blockly) await new Promise(resolve => requestAnimationFrame(resolve));
    return window.Blockly;
}
export async function getWorkspace() {
    while (!(await getBlockly()).mainWorkspace) await new Promise(resolve => requestAnimationFrame(resolve));
    return (await getBlockly()).mainWorkspace;
}
export async function getElement(selector, timeout = 20000) {
    return new Promise((resolve, reject) => {
        const interval = setInterval(() => {
            const element = document.querySelector(selector);
            if (element) {
                clearInterval(interval);
                resolve(element);
            }
        }, 100);
        setTimeout(() => {
            clearInterval(interval);
            reject(null);
        }, timeout);
    });
}
export function getBlockDefine(block) {
    try {
        let def;
        Blockly.Blocks[block].init.apply(
            {
                jsonInit: json => {
                    def = json;
                },
            },
            [],
        );
        return def;
    } catch (e) {
        return { type: "", message0: "" };
    }
}

// ---------- 环境相关（供少数无法适配的判断使用） ----------
export function isPlayer() {
    return env.endsWith("-p");
}
export function isPC() {
    return !!window.__IS_PC__;
}
