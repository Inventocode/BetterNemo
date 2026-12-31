// 作品数据（扩展数据）的读写与 XHR 拦截。

import { SCRIPT_NAME, ENV, isEnv } from "../core/env.js";
import { exts, kn } from "../core/store.js";
import { log, error, isPlayer } from "../core/utils.js";
import { knNewToast } from "../ui/toast.js";
import { EXT_DIALOG_CLS } from "../ui/styles.js";
import { adapter } from "../adapters/index.js";
import { installExt } from "./install.js";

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

export function modifyWorkData(json) {
    json[extDataKey] = {};
    Object.keys(exts).forEach(key => {
        json[extDataKey][key] = exts[key];
    });
    log("修改后作品数据", json);
    return json;
}

export function processResponseText(text) {
    try {
        const json = JSON.parse(text);
        log("作品数据", json);
        if (json[extDataKey]) {
            const extData = json[extDataKey];
            log("扩展数据", extData);
            function installAllExt() {
                for (const key of Object.keys(extData))
                    if (typeof extData[key] === "string") installExt(extData[key]);
                    else installExt(extData[key]._sourceCode, true, key);
            }
            if (isPlayer()) {
                if (isEnv(ENV.KITTEN3_PLAYER, ENV.KITTEN4_PLAYER)) {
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
