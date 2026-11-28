// BetterNemo 自身环境适配器（通过 HookRuntime 直接取 heart）。

import { Adapter } from "./base.js";
import { exts, heart, setHeart } from "../core/store.js";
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
            workspace.toolbox_.add(
                workspace.toolbox_.new_node({
                    name: "ext_" + id,
                    color: exts[id]?.color,
                    icon: { html: `<img src="${exts[id]?.icon?.normal}" draggable="false" style="height:${iconSize};width:${iconSize};">` },
                    blocks: exts[id]?._toolboxXmls,
                }),
            );
        });
    }

    async addMenuButton(text) {
        // BN 环境由 utils.js 的 dsbridge 拦截提供导入入口，不注入菜单按钮
        return undefined;
    }
}

export const bn = new BnAdapter();
