// 运行环境探测与调试端点。

export const PLAYER = new URLSearchParams(window.location.search).get("player");
export const IS_BN_APP = new URLSearchParams(window.location.search).get("is_bn_app");

// --------------- 环境检测 ---------------
export function isPhoneTestEnv() {
    if (PLAYER) return false;
    return !navigator.userAgent.includes("__TEST_ENV__") && BetterNemoVersion === "999999.99";
}
export function isPCTestEnv() {
    return navigator.userAgent.includes("__TEST_ENV__") && BetterNemoVersion === "999999.99";
}
export function isCloudflareEnv() {
    return window.location.hostname == "bn-p.pages.dev";
}
// --------------- 调试配置 ---------------
export let WS_DEBUG_SERVER = "ws://192.168.1.6:1234";
export let HTTP_DEBUG_SERVER = "http://192.168.1.6:8080";
