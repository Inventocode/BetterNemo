// 动态注入脚本/样式，以及浏览器版本读取。

import { isPhoneTestEnv, HTTP_DEBUG_SERVER } from "./env.js";

export function loadScript(src) {
    // if (isCloudflareEnv())
    //     src = `https://gitee.com/oldsquaw/better-nemo/raw/main/${src}`;
    if (isPhoneTestEnv()) src = `${HTTP_DEBUG_SERVER}/${src}`;
    return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}
export function loadStyle(src) {
    // if (isCloudflareEnv())
    //     src = `https://gitee.com/oldsquaw/better-nemo/raw/main/${src}`;
    if (isPhoneTestEnv()) src = `${HTTP_DEBUG_SERVER}/${src}`;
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

export function getBrowserVersion() {
    return parseInt(new UAParser().getResult().browser.version);
}
