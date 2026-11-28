// Toast 提示与 ant-message 样式、成功/警告/错误图标符号。

import { SCRIPT_NAME, env, ENV } from "../core/env.js";
import { addStyle, getElement } from "../core/utils.js";

if (![ENV.KN, ENV.KN_PLAYER].includes(env)) (async () => {
    await getElement("body");
        addStyle(`.ant-message {font-feature-settings: "tnum","tnum";box-sizing: border-box;color: rgba(0,0,0,.85);font-size: 14px;font-variant: tabular-nums;left: 0;line-height: 1.5715;list-style: none;margin: 0;padding: 0;pointer-events: none;position: fixed;top: 8px;width: 100%;z-index: 1010}.ant-message-notice {padding: 8px;text-align: center}.ant-message-notice-content {background: #fff;border-radius: 2px;box-shadow: 0 3px 6px -4px rgba(0,0,0,.12),0 6px 16px 0 rgba(0,0,0,.08),0 9px 28px 8px rgba(0,0,0,.05);display: inline-block;padding: 10px 16px;pointer-events: all; border-radius: 12px;}.ant-message-success .anticon {color: #52c41a}.ant-message-error .anticon {color: #ff4d4f}.ant-message-warning .anticon {color: #faad14}.ant-message-info .anticon,.ant-message-loading .anticon {color: #1890ff}.ant-message .anticon {font-size: 16px;margin-right: 8px;position: relative;top: 1px}.ant-message-notice.ant-move-up-leave.ant-move-up-leave-active {animation-duration: .3s;animation-name: MessageMoveOut}@keyframes MessageMoveOut {0% {max-height: 150px;opacity: 1;padding: 8px}to {max-height: 0;opacity: 0;padding: 0}}.ant-message-rtl,.ant-message-rtl span {direction: rtl}.ant-message-rtl .anticon {margin-left: 8px;margin-right: 0}.IconFont_wrapper__FPeRA {-webkit-font-smoothing: antialiased;color: inherit;display: inline-block;font-style: normal;line-height: 0;text-align: center;text-rendering: optimizeLegibility;text-transform: none;vertical-align: -.125em; font-size: 24px;}`);
    //prettier-ignore
        document.body.insertAdjacentHTML("afterbegin", `<svg aria-hidden="true" width="0" height="0" style="position: absolute; overflow: hidden;"><symbol id="icn_success" viewBox="0 0 1024 1024"><path d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z" fill="#25CC7D" p-id="3769"></path><path d="M753.066667 351.573333a42.666667 42.666667 0 0 1 7.893333 55.893334l-3.242667 4.266666-256 298.666667-0.768 0.810667-0.938666 1.152a42.624 42.624 0 0 1-1.152 1.152l2.858666-3.072a43.008 43.008 0 0 1-27.648 14.634666 42.837333 42.837333 0 0 1-25.856-5.333333l-1.408-0.853333-1.962666-1.28-1.109334-0.810667-170.666666-128a42.666667 42.666667 0 0 1 46.72-71.210667l4.48 2.944 138.666666 103.978667 229.973334-268.288a42.666667 42.666667 0 0 1 60.16-4.608z" fill="#FFFFFF" p-id="3770"></path></symbol><symbol id="icn_warn" viewBox="0 0 1024 1024"><path d="M585.813333 191.573333l321.365334 555.008a85.333333 85.333333 0 0 1-73.813334 128.085334H190.634667a85.333333 85.333333 0 0 1-73.856-128.085334L438.144 191.573333a85.333333 85.333333 0 0 1 147.712 0z" fill="#FFB029" p-id="3935"></path><path d="M498.346667 648.533333a1462.357333 1462.357333 0 0 0-14.378667-96.085333 1128.96 1128.96 0 0 0-6.698667-33.536c-2.048-9.344-3.84-18.133333-5.376-26.410667a302.933333 302.933333 0 0 1-3.669333-25.173333c-0.853333-8.576-1.28-18.602667-1.28-30.08 0-10.282667 1.322667-19.541333 4.053333-27.733333 2.730667-8.106667 6.4-15.104 10.922667-20.821334 4.608-5.76 9.728-10.112 15.488-13.141333a36.992 36.992 0 0 1 17.322667-4.522667 37.546667 37.546667 0 0 1 17.664 4.522667c5.717333 2.986667 10.837333 7.381333 15.317333 13.141333 4.48 5.717333 8.064 12.672 10.794667 20.864 2.730667 8.149333 4.096 17.408 4.096 27.690667a299.605333 299.605333 0 0 1-4.821334 55.253333c-1.450667 8.277333-3.2 17.066667-5.248 26.453334-2.048 9.301333-4.266667 20.48-6.741333 33.493333-2.389333 13.056-4.992 28.458667-7.68 46.250667a1718.613333 1718.613333 0 0 0-6.442667 49.834666 16.725333 16.725333 0 0 1-16.64 14.762667 16.810667 16.810667 0 0 1-16.682666-14.762667z m-23.552 85.632c0-5.461333 1.024-10.666667 3.072-15.616a37.76 37.76 0 0 1 8.576-12.8c3.712-3.626667 7.936-6.485333 12.714666-8.618666a37.674667 37.674667 0 0 1 15.573334-3.2 40.789333 40.789333 0 0 1 28.714666 11.818666 40.789333 40.789333 0 0 1 11.861334 28.416 38.656 38.656 0 0 1-11.818667 28.288 41.344 41.344 0 0 1-28.714667 11.392 39.210667 39.210667 0 0 1-15.616-3.072 42.794667 42.794667 0 0 1-12.714666-8.32 36.565333 36.565333 0 0 1-8.576-12.544 40.277333 40.277333 0 0 1-3.072-15.744z" fill="#FFFFFF" p-id="3936"></path></symbol><symbol id="icn_error" viewBox="0 0 1024 1024"><path d="M512 85.333333c235.648 0 426.666667 191.018667 426.666667 426.666667s-191.018667 426.666667-426.666667 426.666667S85.333333 747.648 85.333333 512 276.352 85.333333 512 85.333333z" fill="#F26B5C" p-id="4131"></path><path d="M703.744 334.634667a42.666667 42.666667 0 0 1 3.968 56.32l-3.541333 4.010666-132.309334 136.96 137.642667 132.949334a42.666667 42.666667 0 0 1-55.893333 64.256l-4.010667-3.498667-137.002667-132.309333-132.906666 137.642666a42.666667 42.666667 0 0 1-64.256-55.893333l3.498666-4.010667 132.266667-137.002666L313.6 401.152a42.666667 42.666667 0 0 1 55.893333-64.256l4.010667 3.498667 136.96 132.266666 132.949333-137.6a42.666667 42.666667 0 0 1 60.330667-0.426666z" fill="#FFFFFF" p-id="4132"></path></symbol></svg>`);
})();
    async function knNewToast(text, icon = "", timeoutOrConfirmText = 5000, confirmCallback = null) {
        // if (![ENV.KN, ENV.KN_PLAYER].includes(env)) return;
        if (text.includes("\n")) {
            text.split("\n").forEach(t => knNewToast(t, icon, timeoutOrConfirmText, confirmCallback));
            return;
        }
        let confirmText = null,
            timeout = -1;
        if (typeof timeoutOrConfirmText === "string") confirmText = timeoutOrConfirmText;
        if (typeof timeoutOrConfirmText === "number") timeout = timeoutOrConfirmText;
        const id = Math.random().toString(36).substring(7);
        if (!document.querySelector("div > div.ant-message > div")) document.body.insertAdjacentHTML("afterbegin", `<div><div class="ant-message"><div></div>`);

        const container = document.querySelector("div > div.ant-message > div");
        container.insertAdjacentHTML("beforeend", `<div class="${SCRIPT_NAME}_${id} ant-message" style="position:static;"><div><div><div class="ant-message-notice Toast_toastPcWrapper__G3ndh"><div class="ant-message-notice-content"><div class="ant-message-custom-content"><i class="IconFont_wrapper__FPeRA Toast_icon__WIkl9"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#${icon}"></use></svg></i><span>${text}${confirmText && confirmCallback ? `　<a>${confirmText}</a>` : ""}</span></div></div></div></div></div></div>`);
        const message = container.querySelector(`div.${SCRIPT_NAME}_${id}.ant-message`);
        if (timeout !== -1)
            setTimeout(() => {
                message.remove();
            }, timeout);
        if (confirmText && confirmCallback)
            message.querySelector("a").addEventListener("click", () => {
                confirmCallback();
                message.remove();
            });
    }

export { knNewToast };
