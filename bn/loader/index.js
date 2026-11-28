// BetterNemo 引导入口：等价于原 loader.js 的执行顺序。
// 产物以 classic script 注入，必须保持全局导出不变（utils.js 与历史扩展仍在读）。

import { installHooks, hook } from "./hooks.js";
import { bridge } from "./bridge.js";
import { initLoading, hideLoader, setLoaderInfo } from "./loading.js";
import { startDebugServer, debugServer } from "./debug.js";
import { loadStyle, loadScript, getBrowserVersion } from "./io.js";
import { initPCTestHide } from "./pctest.js";
import { dnc, DroidNetClient, EventEmitter, selectFileFromDevice } from "./droidnet.js";
import { get_run_mgr, extensionMgrLog, extensionMgrError } from "./util.js";
import { PLAYER, isPhoneTestEnv, isPCTestEnv, isCloudflareEnv, WS_DEBUG_SERVER, HTTP_DEBUG_SERVER } from "./env.js";

// 1. 欢迎日志
console.log(
    "\n%c  Welcome to ❤ BetterNemo - " + BetterNemoVersion + " ❤ for Nemo o(*￣▽￣*)ブ  %c \n\n",
    "border-radius: 5px; padding: 2px; font-weight: bold;" + "background-color: #20A5C4; font-size: 16px; color: white;",
    "",
);

// 2. 模块钩子（必须早于宿主 workspace bundle）
installHooks();

// 3. 通信总线
window.BN_CUEL_BRIDGE = bridge;

// 4. 加载动画
initLoading();

// 5. 调试通道（仅测试环境真正启动）
startDebugServer();

// 6. 主题样式
loadStyle("style.css");

// 7. 电脑端测试时隐藏舞台
initPCTestHide();

// 8. 兼容性全局导出（utils.js 与历史扩展依赖这些名字，勿删）
Object.assign(window, {
    hook,
    get_run_mgr,
    loadScript,
    loadStyle,
    hideLoader,
    setLoaderInfo,
    isPhoneTestEnv,
    isPCTestEnv,
    isCloudflareEnv,
    extensionMgrLog,
    extensionMgrError,
    EventEmitter,
    DroidNetClient,
    selectFileFromDevice,
    dnc,
    getBrowserVersion,
    debugServer,
    WS_DEBUG_SERVER,
    HTTP_DEBUG_SERVER,
});

// 9. 加载页面（顺序不可变：utils → CUELoader → 宿主 bundle）
//    utils/CUELoader 与 loader.js 一道由打包脚本放入 webview 根的 dist/ 下
(async () => {
    window.__DEBUG__ = false;
    setLoaderInfo("加载BN核心");
    await loadScript("dist/utils.js");
    setLoaderInfo("加载CUELoader...");
    await loadScript("dist/CUELoader.user.js");
    setLoaderInfo("加载Nemo核心...");
    if (isCloudflareEnv()) loadScript("https://db0l8fnn8oqtof.database.nocode.cn/storage/v1/object/public/wenjian/anonymous/1776601566193_aowalndxrwh.js");
    else if (isPhoneTestEnv() || isPCTestEnv() || PLAYER) loadScript("assets/workspace.bundle.79d6432e01ccdecb492a.js");
    else loadScript("workspace.bundle.79d6432e01ccdecb492a.js");
    setLoaderInfo("资源加载完成！");
    document.title = "BN Player";
})();
