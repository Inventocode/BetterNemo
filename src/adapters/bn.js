// BetterNemo 自身环境适配器（通过 HookRuntime 直接取 heart）。

import { Adapter, tapFirstSelector } from "./base.js";
import { exts, heart, setHeart, isTurboWarpExt } from "../core/store.js";
import { log, getWorkspace } from "../core/utils.js";

export class BnAdapter extends Adapter {
    async getWebpackReq() {
        // BN 环境不依赖 webpack require，直接视为成功
        return true;
    }

    async getHeart() {
        while (!window.HookRuntime) await new Promise(resolve => requestAnimationFrame(resolve));
        setHeart(HookRuntime.exports.get_webview_runtime().heart.heart);
        log("bn heart", heart);
        return true;
    }

    async reloadToolbox() {
        const workspace = await getWorkspace();
        Object.keys(exts).forEach(id => {
            workspace.toolbox_.children_.find(e => e.name_ == "ext_" + id)?.dispose();
            const iconSize = "36px";
            const node = {
                name: "ext_" + id,
                color: exts[id]?.color,
                blocks: exts[id]?._toolboxXmls,
            };
            if (isTurboWarpExt(id)) {
                // TurboWarp 扩展：不使用图标，显示扩展名文字
                node.text = exts[id]?.title;
            } else {
                node.icon = { html: `<img src="${exts[id]?.icon?.normal}" draggable="false" style="height:${iconSize};width:${iconSize};">` };
            }
            workspace.toolbox_.add(workspace.toolbox_.new_node(node));
        });
    }

    async addMenuButton(text) {
        // BN 环境由 utils.js 的 dsbridge 拦截提供导入入口，不注入菜单按钮
        return undefined;
    }

    autoRun() {
        // Nemo 网页播放器 / 编辑器封面播放按钮
        if (tapFirstSelector([".CUI-player-cover-play-btn", "#playerStart"])) return true;
        // Nemo App WebView：与原生播放按钮一致，向页面桥接发送 SET_RUN_STATE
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

export const bn = new BnAdapter();
