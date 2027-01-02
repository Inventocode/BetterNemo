import { ENV, isEnv } from "../core/env.js";
import { log, error, isPlayer } from "../core/utils.js";
import { webpackReq, heart } from "../core/store.js";
import { adapter } from "../adapters/index.js";
import { reloadToolbox } from "./toolbox.js";
import { installExt } from "./install.js";
import { addExtImportBtn, openExtImport } from "./import.js";
import { hijackXhrReq } from "./workdata.js";
import { extShop, openExtShop } from "../ui/shop.js";
import { extWorkConfig, openWorkConfig } from "../ui/work-config.js";
import { openMoreMenu } from "../ui/more-menu.js";
import { initWorkConfig } from "./work-config.js";
import { knPro } from "./kn/knpro.js";
import { hookKnNativeSave } from "./kn/native-save.js";
import { betterNemo } from "./bn.js";
import { fixBug } from "./fix.js";
import { maybeShowUpdateDialog } from "../ui/changelog.js";
import { installCompilerInjection } from "./compiler.js";

// ==================== 主函数 ====================

/**
 * 主入口函数
 * 按顺序获取依赖、安装示例扩展、启动工具箱刷新
 */
async function main() {
    // 尽早劫持 XHR：播放器在页面启动阶段就会请求作品数据，必须赶在请求响应前挂好
    hijackXhrReq();
    if (isEnv(ENV.KN)) hookKnNativeSave();
    if (!isEnv(ENV.BN)) {
        log("获取 webpack require...");
        // 获取 webpack require
        if (!webpackReq && !(await adapter.getWebpackReq())) {
            error("无法获取 webpack require");
            return;
        }
    }
    if (isEnv(ENV.KN, ENV.KN_PLAYER)) knPro();

    log("获取 heart...");

    // 获取 heart 核心对象
    await adapter.getHeart();
    while (!heart) {
        await adapter.getHeart();
        await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    log("成功获取 heart", heart);
    // 暴露 heart 到全局
    window.heart = heart;
    initWorkConfig();

    // 部分宿主（网页播放器）的 event_bus.error 没有 all.immediate 订阅接口，存在才挂
    heart.event_bus?.error?.all?.immediate?.sub?.((e) => {
        // knNewToast(e.error.stack, "icn_error");
        error(e.error?.stack);
    });

    if (isEnv(ENV.BN)) betterNemo();

    if (adapter.needsCompilerInjection()) (async () => {
        // 网页播放器的 heart 早期可能尚未挂上 runtime_manager，异步创建完成后可从 get_runtime_manager 取到
        while (!(heart?.runtime_manager || heart?.get_runtime_manager?.())?.run_mgr)
            await new Promise((resolve) => requestAnimationFrame(resolve));
        const rm = heart.runtime_manager || heart.get_runtime_manager();
        const runMgr = rm.run_mgr;
        while (!installCompilerInjection(runMgr))
            await new Promise((resolve) => requestAnimationFrame(resolve));
    })();

    if (adapter.supportsRunManager()) (async () => {
        while (!(heart?.runtime_manager || heart?.get_runtime_manager?.())?.run_mgr?.send_action)
            await new Promise((resolve) => requestAnimationFrame(resolve));
        const rm = heart.runtime_manager || heart.get_runtime_manager();
        const send_action = rm.run_mgr.send_action;
        rm.run_mgr.send_action = function () {
            const result = send_action.apply(this, arguments);
            log("send action", ...arguments, "result", result);
            return result;
        };
    })();

    fixBug();

    if (!isPlayer()) {
        if (!isEnv(ENV.BN)) {
            // 原生端 KN 菜单按钮通过 CUEL_NATIVE_ACTION 回调到这里
            window.CUEL_NATIVE_ACTION = (action) => {
                if (action === "import") openExtImport();
                else if (action === "shop") openExtShop();
                else if (action === "workconfig" || action === "config") openWorkConfig();
                else if (action === "more" || action === "menu") openMoreMenu();
            };
            addExtImportBtn();
            // 先加扩展商城，再在它后面加作品配置（保持菜单顺序）
            extShop()
                .catch(error)
                .then(() => extWorkConfig())
                .catch(error);
        }
        // 初次加载工具箱
        await reloadToolbox();
        // 定时刷新工具箱
        setInterval(() => reloadToolbox(), 2000);
    }
    async function testExtension(file) {
        installExt(
            await (await fetch("http:/localhost:8080/" + file)).text(),
            false,
            file,
        );
    }
    if (
        window.__DEBUG__ &&
        !isPlayer() &&
        !new URLSearchParams(location.search).has("workId")
    ) {
        // testExtension('MY_EXTENSION.cue.js');
        // testExtension('源码云空间.cue.js');
        // testExtension("other/柠支付.cue.js");
        testExtension("other/调试.cue.js");
    }
    // 网页播放器只负责播放，不弹脚本更新说明
    if (!isEnv(ENV.KITTEN3_PLAYER, ENV.KITTEN4_PLAYER, ENV.BN_PLAYER)) maybeShowUpdateDialog().catch(error);
}

export { main };
