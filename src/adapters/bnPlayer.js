// Nemo 网页播放器（nemo.codemao.cn/w/WORK_ID，CUE Player /nemo/WORK_ID）适配器。
// 宿主是独立的 webpack 5 构建（webpackChunknemo），heart 通过单例模块暴露，
// 播放器没有积木编辑区，只注册运行时 domain function / action。

import { Adapter, tapFirstSelector } from "./base.js";
import { heart, setWebpackReq, setHeart } from "../core/store.js";
import { log } from "../core/utils.js";
import { probeFactories } from "../core/probe.js";

/** 上次兜底探测时间：main 的等待循环每帧都会调用 getHeart，节流避免反复扫工厂源码 */
let lastHeartProbe = 0;
/** responseText 原生 getter（懒取，只在浏览器里存在） */
let nativeResponseTextGetter;

function pickHeartCore(exportsValue) {
    if (exportsValue === null || (typeof exportsValue !== "object" && typeof exportsValue !== "function")) return undefined;
    for (const key of Object.keys(exportsValue)) {
        let getter;
        try {
            getter = exportsValue[key];
        } catch (e) {
            continue;
        }
        if (typeof getter !== "function") continue;
        let source = "";
        try {
            source = Function.prototype.toString.call(getter);
        } catch (e) {}
        // 只调用单例 getter（形如 function o(){return r.get_instance()}）
        if (!source.includes("get_instance")) continue;
        let instance;
        try {
            instance = getter();
        } catch (e) {
            continue;
        }
        if (!instance || typeof instance.get_heart !== "function") continue;
        let core;
        try {
            core = instance.get_heart();
        } catch (e) {
            continue;
        }
        if (core && typeof core.get_registry === "function") return core;
    }
    return undefined;
}

function getNativeResponseTextGetter() {
    if (nativeResponseTextGetter) return nativeResponseTextGetter;
    let proto = typeof XMLHttpRequest !== "undefined" ? XMLHttpRequest.prototype : null;
    while (proto) {
        const desc = Object.getOwnPropertyDescriptor(proto, "responseText");
        if (desc && typeof desc.get === "function") {
            nativeResponseTextGetter = desc.get;
            return nativeResponseTextGetter;
        }
        proto = Object.getPrototypeOf(proto);
    }
    return null;
}

export class BnPlayerAdapter extends Adapter {
    hasBlockEditor() {
        return false;
    }

    async getWebpackReq() {
        if (window.__req && typeof window.__req.m === "object") {
            setWebpackReq(window.__req);
            log("复用已有 window.__req");
            return true;
        }
        const reqGetter = __webpack_require__ => {
            window.__req = __webpack_require__;
            setWebpackReq(__webpack_require__);
            log("已捕获 __webpack_require__（Nemo）");
        };
        // Nemo 的 webpack runtime 未暴露模块缓存（无 req.c），但 push 到 chunk 队列
        // 仍然会把 __webpack_require__ 作为 runtime 回调的第一个参数传进来。
        if (!window.webpackChunknemo) window.webpackChunknemo = [];
        window.webpackChunknemo.push([["__cue_require_getter__"], {}, reqGetter]);
        while (!window.__req) await new Promise(resolve => requestAnimationFrame(resolve));
        return true;
    }

    async getHeart() {
        if (heart) return true;
        if (!window.__req) return false;
        const now = Date.now();
        if (now - lastHeartProbe < 250) return false;
        lastHeartProbe = now;
        const core = probeFactories(window.__req, {
            sourceMatch: source => source.includes("get_instance=function") && source.includes("this.instance||"),
            visit: pickHeartCore,
        });
        if (!core) return false;
        try {
            if (!core.registry && typeof core.get_registry === "function") core.get_registry();
        } catch (e) {}
        setHeart(core);
        log("Nemo heart 已获取");
        return true;
    }

    async reloadToolbox() {}

    async addMenuButton(text) {
        return undefined;
    }

    /**
     * Nemo 的作品数据 .bcm 里，扩展数据以 <BN_WORK_EXT_DATA>{json}</BN_WORK_EXT_DATA>
     * 追加在某个实体的 blocksXML 末尾（与原生存档一致）。宿主解析前要把这段剥离掉，
     * 并转换成顶层 CUE 字段交给通用的扩展信任弹窗 / 安装流程。
     */
    interceptXhr({ url, xhr, isWorkDataUrl, transformBnWorkData }) {
        if (!isWorkDataUrl(url)) return undefined;
        // 响应类型为 json 时 responseText 不可读，交给 workdata 的 load 兜底
        if (xhr.responseType && xhr.responseType !== "text") return undefined;
        const nativeGet = getNativeResponseTextGetter();
        if (!nativeGet) return undefined;
        try {
            let cached = null;
            Object.defineProperty(xhr, "responseText", {
                configurable: true,
                enumerable: true,
                get() {
                    let raw;
                    try {
                        raw = nativeGet.call(this);
                    } catch (e) {
                        return "";
                    }
                    if (!raw || this.readyState !== 4) return raw;
                    if (cached === null) cached = transformBnWorkData ? transformBnWorkData(raw) : raw;
                    return cached;
                },
            });
        } catch (e) {}
        return undefined;
    }

    onExtInstalled() {
        // 作品在扩展安装前可能已编译过，清掉程序缓存保证开播时重新编译
        try {
            const runtimeManager = heart?.runtime_manager || heart?.get_runtime_manager?.();
            runtimeManager?.run_mgr?.orf?.program_cache?.clear?.();
        } catch (e) {}
    }

    applyFix() {}

    autoRun() {
        if (tapFirstSelector([".CUI-player-cover-play-btn", "#playerStart"])) return true;
        // Nemo 网页播放器同样保留 dsbridge 的 SET_RUN_STATE 入口
        try {
            const dsf = window._dsf;
            if (dsf && typeof dsf.postMessage === "function") {
                dsf.postMessage("SET_RUN_STATE", "true");
                return true;
            }
        } catch (e) {}
        return false;
    }
}

export const bnPlayer = new BnPlayerAdapter();
