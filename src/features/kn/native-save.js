// KN 原生端（Nemo App 的 KN 编辑器）存档走原生 network.fileUpload 桥，
// 不经过 XHR，所以 kn.js 的 upload.qiniup.com 拦截拿不到这次上传。
// 这里在 dsbridge 调用层把当前扩展数据写进作品 JSON（字段与格式同 web 存档一致）。

import { log, error } from "../../core/utils.js";
import { modifyWorkData } from "../workdata.js";

const WORK_KEY_RE = /\.bcmkn(?:k|h)?$/i;

function isWorkUpload(data) {
    return !!(data && typeof data === "object" && typeof data.key === "string" && WORK_KEY_RE.test(data.key.split("?")[0]));
}

function injectIntoText(data) {
    if (typeof data.text !== "string") return false;
    const json = JSON.parse(data.text);
    if (!json || typeof json !== "object" || Array.isArray(json)) return false;
    data.text = JSON.stringify(modifyWorkData(json));
    return true;
}

function injectIntoDataUrl(data) {
    if (typeof data.dataUrl !== "string") return false;
    const comma = data.dataUrl.indexOf(",");
    if (comma < 0) return false;
    const header = data.dataUrl.slice(0, comma + 1);
    const binary = atob(data.dataUrl.slice(comma + 1));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const text = new TextDecoder("utf-8").decode(bytes);
    const json = JSON.parse(text);
    if (!json || typeof json !== "object" || Array.isArray(json)) return false;
    const newBytes = new TextEncoder().encode(JSON.stringify(modifyWorkData(json)));
    let out = "";
    const CHUNK = 0x8000;
    for (let i = 0; i < newBytes.length; i += CHUNK) {
        out += String.fromCharCode.apply(null, newBytes.subarray(i, i + CHUNK));
    }
    data.dataUrl = header + btoa(out);
    return true;
}

let installed = false;

/** 拦截 window._dsbridge.call 里对 network.fileUpload 的原生存档上传 */
export function hookKnNativeSave() {
    if (installed) return true;
    const dsbridge = window._dsbridge;
    if (!dsbridge || typeof dsbridge.call !== "function") return false;

    const originalCall = dsbridge.call.bind(dsbridge);
    const wrappedCall = function (name, argStr) {
        if (name === "network.fileUpload" && typeof argStr === "string") {
            try {
                const payload = JSON.parse(argStr);
                const data = payload && payload.data;
                if (isWorkUpload(data)) {
                    let changed = false;
                    try {
                        changed = injectIntoText(data);
                    } catch (e) {
                        error("KN 原生存档解析 text 失败", e);
                    }
                    if (!changed) {
                        try {
                            changed = injectIntoDataUrl(data);
                        } catch (e) {
                            error("KN 原生存档解析 dataUrl 失败", e);
                        }
                    }
                    if (changed) argStr = JSON.stringify(payload);
                }
            } catch (e) {
                error("KN 原生存档写入扩展数据失败", e);
            }
        }
        return originalCall(name, argStr);
    };

    // 优先原地覆盖 call 方法；Java 桥对象不可写时退回替换 window._dsbridge
    try {
        dsbridge.call = wrappedCall;
        if (dsbridge.call === wrappedCall) {
            installed = true;
            log("已劫持 KN 原生存档上传");
            return true;
        }
    } catch (e) {}
    try {
        Object.defineProperty(window, "_dsbridge", {
            configurable: true,
            get() {
                return { call: wrappedCall };
            },
        });
        installed = true;
        log("已劫持 KN 原生存档上传（代理）");
        return true;
    } catch (e) {
        error("无法劫持 KN 原生存档上传", e);
        return false;
    }
}
