// 作品数据（扩展数据）的读写与 XHR 拦截。

import { SCRIPT_NAME } from "../core/env.js";
import { exts, kn } from "../core/store.js";
import { log, error, isPlayer } from "../core/utils.js";
import { knNewToast } from "../ui/toast.js";
import { EXT_DIALOG_CLS } from "../ui/styles.js";
import { adapter } from "../adapters/index.js";
import { installExt } from "./install.js";

export const extDataKey = "CUE";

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
                            <div class="${EXT_DIALOG_CLS}__warn">您正在播放的作品使用了扩展，具有安全风险，请确认此作品和以下扩展是可信的，恶意的作品或扩展可以盗取您的账号，加载器开发团队不会承担扩展造成的任何损失。</div>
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

export async function hijackXhrReq() {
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

        // 加载（通用 .bcm/.bcm4/.bcmkn）
        if (url && typeof url === "string")
            if (url.startsWith("https://creation.bcmcdn.com/") && (url.endsWith(".bcm") || url.endsWith(".bcm4") || url.endsWith(".bcmkn"))) {
                log("请求", url, this);
                this.addEventListener("load", function () {
                    processResponseText(this.responseText);
                });
            }

        return originalSend.apply(this, arguments);
    };
}
