// 作品数据（扩展数据）的读写与 XHR 拦截。

import { SCRIPT_NAME, ENV, isEnv } from "../core/env.js";
import { exts, kn } from "../core/store.js";
import { log, error, isPlayer } from "../core/utils.js";
import { knNewToast } from "../ui/toast.js";
import { EXT_DIALOG_CLS } from "../ui/styles.js";
import { adapter } from "../adapters/index.js";
import { installExt } from "./install.js";
import { WORK_CONFIG_KEY, getSerializableWorkConfig, loadWorkConfig, resumeWorkAutoRun } from "./work-config.js";

export const extDataKey = "CUE";

/** 播放器信任弹窗主文案（与 KN 播放器保持一致） */
const TRUST_WARN = "您正在播放的作品使用了扩展，具有安全风险，请确认此作品和以下扩展是可信的，恶意的作品或扩展可以盗取您的账号，加载器开发团队不会承担扩展造成的任何损失。";

/** 每项扩展前的圆点图标 */
const TRUST_DOT =
    '<i class="cuel-note__dot"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false" viewBox="0 0 1024 1024"><path d="M512 512m-213.333333 0a213.333333 213.333333 0 1 0 426.666666 0 213.333333 213.333333 0 1 0-426.666666 0Z" fill="#D9D9D9"></path></svg></i>';

/** 网页播放器（K3/K4）没有 KN 宿主图标与排版类，使用自包含的 cuel 样式弹窗 */
function showWebPlayerTrustDialog(extData, installAllExt) {
    // 同一作品重复触发加载时不叠加多个弹窗
    if (document.querySelector(`.${SCRIPT_NAME}ExtDialog`)) return;
    const items = Object.keys(extData)
        .map(key => `<div class="cuel-note">${TRUST_DOT}<div class="cuel-note__text">${extData[key].title} (${key})</div></div>`)
        .join("");
    document.body.insertAdjacentHTML(
        "beforeend",
        `<div class="cuel-dialog ${EXT_DIALOG_CLS} ${SCRIPT_NAME}ExtDialog">
            <div class="cuel-dialog__close ${SCRIPT_NAME}ExtDialog__close">×</div>
            <div class="${EXT_DIALOG_CLS}__main">
                <div class="${EXT_DIALOG_CLS}__title">即将安装以下扩展</div>
                <div class="${EXT_DIALOG_CLS}__warn">${TRUST_WARN}</div>
                <div class="${EXT_DIALOG_CLS}__list">${items}</div>
                <div class="${EXT_DIALOG_CLS}__foot ${EXT_DIALOG_CLS}__foot--ok"><a class="${EXT_DIALOG_CLS}__link okBtn">是的，我信任</a></div>
                <div class="${EXT_DIALOG_CLS}__foot ${EXT_DIALOG_CLS}__foot--why"><a target="_blank" href="https://better-nemo.feishu.cn/wiki/OJRfwEtnSig3ezknuY9cshhPnpg" class="${EXT_DIALOG_CLS}__link">为什么总是出现此提示</a></div>
            </div>
        </div>`,
    );
    const dialog = document.querySelector(`.${SCRIPT_NAME}ExtDialog`);
    if (!dialog) return;
    const closeButton = dialog.querySelector(`.${SCRIPT_NAME}ExtDialog__close`);
    const okButton = dialog.querySelector(".okBtn");
    closeButton.onclick = () => dialog.remove();
    okButton.onclick = () => {
        dialog.remove();
        installAllExt();
    };
}

/** 作品数据请求地址（含播放器的 .json / .bcm 系列） */
function isWorkDataUrl(url) {
    if (typeof url !== "string") return false;
    if (url.startsWith("https://creation.bcmcdn.com/") || url.startsWith("https://creation.codemao.cn/")) {
        const path = url.split("?")[0];
        return path.endsWith(".bcm") || path.endsWith(".bcm4") || path.endsWith(".bcmkn") || path.endsWith(".json");
    }
    return false;
}

/** Nemo 作品 .bcm 把扩展数据以 <BN_WORK_EXT_DATA> 标签追加在 blocksXML 末尾 */
const BN_EXT_TAG = "<BN_WORK_EXT_DATA>";

/** 遍历 Nemo 作品里所有带 blocksXML 的实体（actors / scenes / procedures） */
function forEachBlockEntity(json, visit) {
    const buckets = [json && json.actors && json.actors.actors_dict, json && json.scenes && json.scenes.scenes_dict, json && json.procedures && json.procedures.procedure_dict];
    for (const dict of buckets) {
        if (!dict || typeof dict !== "object") continue;
        for (const key of Object.keys(dict)) {
            const entity = dict[key];
            if (entity && typeof entity === "object") visit(entity);
        }
    }
}

/**
 * 从 Nemo 作品 JSON 里抽出 BN 扩展数据与作品配置，并把标签从 blocksXML 中剥离。
 * @param {any} json 已解析的作品数据（原地修改）
 * @returns {{ extData: Record<string, any> | null, config: Record<string, any> | null }}
 */
export function extractBnWorkData(json) {
    let extData = null;
    let config = null;
    forEachBlockEntity(json, entity => {
        const xml = entity.blocksXML;
        if (typeof xml !== "string" || !xml.includes(BN_EXT_TAG)) return;
        entity.blocksXML = xml.replace(/<BN_WORK_EXT_DATA>[\s\S]*?<\/BN_WORK_EXT_DATA>/g, "");
        const match = /<BN_WORK_EXT_DATA>([\s\S]*?)<\/BN_WORK_EXT_DATA>/.exec(xml);
        if (!match) return;
        try {
            const parsed = JSON.parse(match[1]);
            if (!parsed || typeof parsed !== "object") return;
            if (!extData) {
                const candidate = parsed[extDataKey] && typeof parsed[extDataKey] === "object" ? parsed[extDataKey] : parsed;
                if (candidate && typeof candidate === "object" && Object.keys(candidate).length) extData = candidate;
            }
            if (!config && parsed[WORK_CONFIG_KEY] && typeof parsed[WORK_CONFIG_KEY] === "object") config = parsed[WORK_CONFIG_KEY];
        } catch (e) {
            error("解析 BN 扩展数据失败", e);
        }
    });
    return { extData, config };
}

/**
 * 兼容旧接口：只返回扩展数据。
 * @param {any} json
 * @returns {Record<string, any> | null}
 */
export function extractBnWorkExtData(json) {
    return extractBnWorkData(json).extData;
}

/**
 * 把 Nemo 作品响应文本转成通用格式：剥离 <BN_WORK_EXT_DATA>，并把扩展数据与作品配置
 * 合并到顶层 CUE / CUE_CONFIG 字段。宿主（Nemo 播放器）读取响应前就拿到干净的作品数据。
 */
export function transformBnWorkData(text) {
    if (typeof text !== "string" || !text.includes(BN_EXT_TAG)) return text;
    try {
        const json = JSON.parse(text);
        const { extData, config } = extractBnWorkData(json);
        if (extData) json[extDataKey] = Object.assign({}, json[extDataKey], extData);
        if (config) json[WORK_CONFIG_KEY] = Object.assign({}, json[WORK_CONFIG_KEY], config);
        return JSON.stringify(json);
    } catch (e) {
        error("处理 BN 作品扩展数据失败", e);
        return text;
    }
}

export function modifyWorkData(json) {
    json[extDataKey] = {};
    Object.keys(exts).forEach(key => {
        json[extDataKey][key] = exts[key];
    });
    const config = getSerializableWorkConfig();
    if (config) json[WORK_CONFIG_KEY] = config;
    else delete json[WORK_CONFIG_KEY];
    log("修改后作品数据", json);
    return json;
}

export function processResponseText(text) {
    try {
        const json = JSON.parse(text);
        log("作品数据", json);
        if (!json[extDataKey] || json[WORK_CONFIG_KEY] === undefined) {
            // 兜底：未经过 transformBnWorkData 的 Nemo 作品（如 responseType=json）直接在这里提取
            const bnData = extractBnWorkData(json);
            if (!json[extDataKey] && bnData.extData) json[extDataKey] = bnData.extData;
            if (json[WORK_CONFIG_KEY] === undefined && bnData.config) json[WORK_CONFIG_KEY] = bnData.config;
        }
        const extData = json[extDataKey];
        const hasExt = !!(extData && typeof extData === "object" && Object.keys(extData).length);
        // 有扩展时先等扩展安装完成（播放器还包含用户信任确认），再让「自动运行」触发
        loadWorkConfig(json[WORK_CONFIG_KEY] ?? null, { holdAutoRun: hasExt });
        if (hasExt) {
            log("扩展数据", extData);
            function installAllExt() {
                const tasks = [];
                for (const key of Object.keys(extData)) {
                    if (typeof extData[key] === "string") tasks.push(installExt(extData[key]));
                    else tasks.push(installExt(extData[key]._sourceCode, true, key));
                }
                Promise.allSettled(tasks).then(() => resumeWorkAutoRun());
            }
            if (isPlayer()) {
                if (isEnv(ENV.KITTEN3_PLAYER, ENV.KITTEN4_PLAYER, ENV.BN_PLAYER)) {
                    // K3/K4 网页播放器：使用自包含弹窗，不依赖 KN 的图标 sprite 与宿主排版类
                    showWebPlayerTrustDialog(extData, installAllExt);
                    return;
                }
                if (!kn.stageUtils) knNewToast("角色对象不可用！", "icn_error", 100000);
                const root = document.querySelector("#root");
                function extItem(text) {
                    return `<div class="cuel-note"><i class="cuel-note__dot"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_point"></use></svg></i><div class="cuel-note__text KittenNVersion_textWrapper__9XIWE">${text}</div></div>`;
                }
                root.insertAdjacentHTML(
                    "beforeend",
                    `<div class="cuel-dialog ${EXT_DIALOG_CLS} ${SCRIPT_NAME}ExtDialog">
                        <div class="cuel-dialog__close ${SCRIPT_NAME}ExtDialog__close"><i class="IconFont_wrapper__FPeRA"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_close"></use></svg></i></div>
                        <div class="${EXT_DIALOG_CLS}__main">
                            <div class="${EXT_DIALOG_CLS}__title">即将安装以下扩展</div>
                            <div class="${EXT_DIALOG_CLS}__warn">${TRUST_WARN}</div>
                            <div class="${EXT_DIALOG_CLS}__list">${Object.keys(extData)
                                .map(key => extItem(`${extData[key].title} (${key})`))
                                .join("")}</div>
                            <div class="${EXT_DIALOG_CLS}__foot ${EXT_DIALOG_CLS}__foot--ok"><a class="${EXT_DIALOG_CLS}__link okBtn">是的，我信任<i class="IconFont_wrapper__FPeRA KittenNVersion_chevronRigth__mDmNl"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_chevron-right"></use></svg></i></a></div>
                            <div class="${EXT_DIALOG_CLS}__foot ${EXT_DIALOG_CLS}__foot--why"><a target="_blank" href="https://better-nemo.feishu.cn/wiki/OJRfwEtnSig3ezknuY9cshhPnpg" class="${EXT_DIALOG_CLS}__link">为什么总是出现此提示<i class="IconFont_wrapper__FPeRA KittenNVersion_chevronRigth__mDmNl"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_chevron-right"></use></svg></i></a></div>
                        </div>
                    </div>`,
                );
                const dialog = root.querySelector(`.${SCRIPT_NAME}ExtDialog`);
                const closeButton = dialog.querySelector(`.${SCRIPT_NAME}ExtDialog__close`);
                const okButton = dialog.querySelector(".okBtn");
                closeButton.onclick = () => dialog.remove();
                okButton.onclick = () => {
                    dialog.remove();
                    installAllExt();
                };
            } else installAllExt();
        }
    } catch (e) {}
}

/**
 * 从已解析的作品扩展数据（{ CUE, CUE_CONFIG }）安装全部扩展并恢复配置。
 * 供 KN Next 等通过 fetch 打开作品的宿主使用；等待全部扩展安装完成。
 * @param {{CUE?: Record<string, any>, CUE_CONFIG?: any}} data
 */
export async function installWorkExtData(data) {
    if (!data || typeof data !== "object") return;
    const extData = data[extDataKey] && typeof data[extDataKey] === "object" ? data[extDataKey] : data;
    loadWorkConfig(data[WORK_CONFIG_KEY] ?? null, { holdAutoRun: false });
    const tasks = [];
    for (const key of Object.keys(extData)) {
        if (key === WORK_CONFIG_KEY) continue;
        const source = typeof extData[key] === "string" ? extData[key] : extData[key] && typeof extData[key] === "object" ? extData[key]._sourceCode : "";
        if (!source) continue;
        // 同一扩展已安装（重复打开同一作品 / 保存后重新拉取快照）时不重复安装，避免再弹覆盖确认
        if (Object.values(exts).some(ext => ext && ext._sourceCode === source)) continue;
        tasks.push(installExt(source, true, key));
    }
    await Promise.allSettled(tasks);
}

/**
 * 生成可写入宿主作品数据的扩展载荷（CUE / CUE_CONFIG 均为纯 JSON）。
 * @returns {{CUE: Record<string, any>, CUE_CONFIG?: any}}
 */
export function getWorkExtPayload() {
    return JSON.parse(JSON.stringify(modifyWorkData({})));
}

let xhrHijacked = false;
export async function hijackXhrReq() {
    if (xhrHijacked) return;
    xhrHijacked = true;
    log("开始劫持XHR请求");
    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (method, url) {
        this._interceptedUrl = url;
        return originalOpen.apply(this, arguments);
    };
    XMLHttpRequest.prototype.send = function (body) {
        const url = this._interceptedUrl;

        // 环境相关的保存/加载拦截，交给 adapter 处理
        const ctx = {
            url,
            body,
            originalSend,
            thisArg: this,
            xhr: this,
            modifyWorkData,
            processResponseText,
            isWorkDataUrl,
            transformBnWorkData,
            error,
            knNewToast,
        };
        const handled = adapter.interceptXhr(ctx);
        if (handled === "handled") return;

        // 保存（Kitten/Kitten4 使用 base64 putb64）
        if (url && typeof url === "string" && url.startsWith("https://upload.qiniup.com/putb64/-1/")) {
            if (typeof body === "string")
                try {
                    const decodedString = Base64.decode(body);
                    let jsonObject = JSON.parse(decodedString);
                    const TARGET_KEYS = ["work_type", "project_name"];
                    if (TARGET_KEYS.some(key => key in jsonObject)) {
                        jsonObject = modifyWorkData(jsonObject);
                        return originalSend.call(this, Base64.encode(JSON.stringify(jsonObject)));
                    }
                } catch (e) {
                    error(e);
                }
        }

        // 加载（通用 .bcm/.bcm4/.bcmkn，以及播放器的作品数据 .json）
        if (isWorkDataUrl(url)) {
            log("请求", url, this);
            this.addEventListener("load", function () {
                // 播放器（新版）会用 responseType=json 请求作品数据，此时 responseText 不可读
                const text =
                    this.responseType === "json"
                        ? this.response != null
                            ? JSON.stringify(this.response)
                            : ""
                        : this.responseText;
                if (text) processResponseText(text);
            });
        }

        return originalSend.apply(this, arguments);
    };
}

let fetchHijacked = false;

/**
 * 劫持 fetch：KN Next 等使用 fetch JSON 的宿主由 adapter 在请求/响应阶段
 * 注入或提取扩展数据（旧宿主 adapter 不实现这两个钩子，直接透传）。
 */
export function hijackFetchReq() {
    if (fetchHijacked) return;
    if (typeof window === "undefined" || typeof window.fetch !== "function") return;
    fetchHijacked = true;
    const originalFetch = window.fetch;
    window.fetch = async function (input, init) {
        const url = typeof input === "string" ? input : input && typeof input.url === "string" ? input.url : "";
        const method = String((init && init.method) || (input && input.method) || "GET").toUpperCase();
        const bodyText = init && typeof init.body === "string" ? init.body : null;
        let nextInit = init;
        let requestMeta = null;
        try {
            const modified = await adapter.prepareFetchRequest?.({
                url,
                method,
                bodyText,
                getWorkExtPayload,
                error,
            });
            if (modified && typeof modified.body === "string") {
                nextInit = { ...(init || {}), body: modified.body };
                requestMeta = modified.meta || null;
            }
        } catch (e) {
            error("改写 fetch 请求失败", e);
        }
        const response = await originalFetch.call(this, input, nextInit);
        try {
            const replaced = await adapter.handleFetchResponse?.({
                url,
                method,
                response,
                requestMeta,
                installWorkExtData,
                error,
            });
            if (replaced) return replaced;
        } catch (e) {
            error("处理 fetch 响应失败", e);
        }
        return response;
    };
}
