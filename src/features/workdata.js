// 作品数据（扩展数据）的读写与 XHR 拦截。

import { SCRIPT_NAME } from "../core/env.js";
import { exts, kn } from "../core/store.js";
import { log, error, isPlayer } from "../core/utils.js";
import { knNewToast } from "../ui/toast.js";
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
                    return `<div style="display:flex;margin-top: 10px;"><i style="font-size:24px;margin-right:10px;line-height: 0;"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_point"></use></svg></i><div class="KittenNVersion_textWrapper__9XIWE" style="color:#000;font-size:16px;font-style:normal;font-weight:400;line-height:24px;">${text}</div></div>`;
                }
                root.insertAdjacentHTML(
                    "beforeend",
                    `<div class="${SCRIPT_NAME}ExtDialog" style="color:rgba(0,0,0,.85);font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica Neue,Arial,Noto Sans,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol,Noto Color Emoji;font-size:14px;pointer-events:auto;box-sizing:border-box;background:#fff;border-radius:24px;bottom:0;display:flex;flex-direction:column;left:0;margin:auto;overflow:hidden;position:fixed;right:0;top:0;z-index:var(--z-index-modal);width:50vw;height: 50vh;"><div class="closeBtn" style="color:var(--T1);cursor:pointer;display:flex;font-size:24px;position:absolute;right:16px;top:16px;width:24px;"><i class="IconFont_wrapper__FPeRA"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_close"></use></svg></i></div><div style="display:flex;margin:24px;flex-direction:column;"><div style="color:#000;font-size:20px;letter-spacing:2px;margin-bottom:16px;">即将安装以下扩展</div><div style="color:red;">您正在播放的作品使用了扩展，具有安全风险，请确认此作品和以下扩展是可信的，恶意的作品或扩展可以盗取您的账号，加载器开发团队不会承担扩展造成的任何损失。</div><div style="overflow-y:scroll;padding-right:24px;height: 220px;">${Object.keys(extData)
                        .map(key => extItem(`${extData[key].title} (${key})`))
                        .join("")}</div><div style="font-size:16px;position: absolute;bottom: 70px;right: 0;margin-right: 30px;"><a class="okBtn" style="font-size:16px;color:#6536e8;">是的，我信任<i class="IconFont_wrapper__FPeRA KittenNVersion_chevronRigth__mDmNl"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_chevron-right"></use></svg></i></a></div><div style="font-size:16px;position: absolute;bottom: 30px;right: 0;margin-right: 30px;"><a target="_blank" href="https://better-nemo.feishu.cn/wiki/OJRfwEtnSig3ezknuY9cshhPnpg" style="font-size:16px;color:#6536e8;">为什么总是出现此提示<i class="IconFont_wrapper__FPeRA KittenNVersion_chevronRigth__mDmNl"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_chevron-right"></use></svg></i></a></div></div></div>`,
                );
                const dialog = root.querySelector(`.${SCRIPT_NAME}ExtDialog`);
                const closeButton = dialog.querySelector(".closeBtn");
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
