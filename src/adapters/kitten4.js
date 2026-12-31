// Kitten4 编辑器适配器。webpack 捕获与 Kitten 相同，工具箱/菜单/修复不同。

import { KittenAdapter } from "./kitten.js";
import { exts, isTurboWarpExt } from "../core/store.js";
import { SCRIPT_NAME } from "../core/env.js";
import { log, getElement, getWorkspace } from "../core/utils.js";

export class Kitten4Adapter extends KittenAdapter {
    async reloadToolbox() {
        const workspace = await getWorkspace();
        Object.keys(exts).forEach(id => {
            workspace.toolbox_.children_.find(e => e.name_ == "ext_" + id)?.dispose();
            if (!exts[id]?._toolboxXmls) return;
            const iconSize = "24px";
            const blocks = exts[id]?._toolboxXmls;
            const node = {
                text: exts[id]?.title,
                name: "ext_" + id,
                blocks,
            };
            // TurboWarp 扩展：不使用图标，只保留文字
            if (!isTurboWarpExt(id)) {
                node.icon = { html: `<img src="${exts[id]?.icon?.normal}" draggable="false" style="height:${iconSize};width:${iconSize};">` };
            }
            workspace.toolbox_.add(workspace.toolbox_.new_node(node));
        });
    }

    async addMenuButton(text) {
        const menu = await getElement("#header-setting-btn > div.CUI-menu-menu");
        const button = document.createElement("div");
        button.className = "CUI-menu-menu-item CUI-menu-bg-hover";
        button.innerHTML = `<div class="CUI-menu-menu-item-wrap cuel-menu-item-wrap">${text}</div>`;
        menu.appendChild(button);
        return button;
    }

    applyFix() {
        super.applyFix();
        // 修复下拉框高度为 0
        (async () => {
            const targetNode = await getElement("div.blocklyWidgetDiv");
            const config = { attributes: true, childList: false, subtree: false };
            const callback = function (mutationsList, observer) {
                for (let mutation of mutationsList) {
                    if (targetNode.style.height === "0px") {
                        targetNode.style.height = "";
                    }
                }
            };
            const observer = new MutationObserver(callback);
            observer.observe(targetNode, config);
        })();
    }
}

export const kitten4 = new Kitten4Adapter();
