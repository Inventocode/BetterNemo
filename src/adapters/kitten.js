// Kitten 编辑器（编程猫 Kitten）适配器。

import { Adapter } from "./base.js";
import { exts, webpackReq, heart, setWebpackReq, setHeart } from "../core/store.js";
import { SCRIPT_NAME } from "../core/env.js";
import { log, error, isRecord, getElement, textToXml, getWorkspace, addStyle } from "../core/utils.js";

export class KittenAdapter extends Adapter {
    async getWebpackReq() {
        if (window.__req && typeof window.__req.c === "object") {
            setWebpackReq(window.__req);
            log("复用已有 window.__req");
            return true;
        }
        const reqGetter1 = (module, exports, __webpack_require__) => {
            window.__req = __webpack_require__;
            setWebpackReq(__webpack_require__);
            log("已捕获 __webpack_require__");
        };
        if (!window.webpackJsonp || typeof window.webpackJsonp.push !== "function") {
            error("webpackJsonp 不可用，无法注入");
            return false;
        }
        window.webpackJsonp.push([["__require_getter__"], { __require_getter__: reqGetter1 }, [["__require_getter__"]]]);
        while (!webpackReq) await new Promise(resolve => requestAnimationFrame(resolve));
        return true;
    }

    async getHeart() {
        for (const id of Object.keys(webpackReq.c)) {
            const cacheEntry = webpackReq.c[id];
            const exportsValue = cacheEntry?.exports;
            const candidateRecord = isRecord(exportsValue) ? exportsValue : null;
            const candidates = [exportsValue, candidateRecord?.default, candidateRecord?.i, candidateRecord?.a, candidateRecord?.b];
            for (const candidate of candidates) {
                if (isRecord(candidate) && typeof candidate.get_heart === "function") {
                    while (!heart) {
                        await new Promise(resolve => requestAnimationFrame(resolve));
                        try {
                            setHeart(candidate.get_heart());
                        } catch (e) {}
                    }
                    return true;
                }
            }
        }
        return false;
    }

    async reloadToolbox() {
        const workspace = await getWorkspace();
        let tree = workspace.options.languageTree.cloneNode(true);
        while (tree.querySelector('[name="Loading"]')) {
            tree = workspace.options.languageTree.cloneNode(true);
            await new Promise(resolve => requestAnimationFrame(resolve));
        }
        Object.keys(exts).forEach(id => {
            tree.querySelector(`[data-ext-id="${id}"]`)?.remove();
            const category = textToXml(`<category data-ext-id="${id}" name="${exts[id]?.title}" colour="${exts[id]?.color}"></category>`);
            exts[id]?._toolboxXmls.forEach(xml => category.appendChild(xml));
            tree.appendChild(category);
        });
        workspace.options.languageTree = tree;
        workspace.update_toolbox(tree);
        const treeRoot = await getElement("#workspace > div > div > div.blocklyTreeRoot");
        treeRoot.childNodes.forEach(node => {
            const name = node.querySelector("span.blocklyTreeLabel")?.innerText;
            node.setAttribute("category-name", name);
        });
    }

    async addMenuButton(text) {
        const menu = await getElement("#kitten_main_container > header > div.header_right--pB91K > div.header-btn--2q2v7.prevent-active--2Bf7o > div.header-dropdown--xv3Ao");
        const button = document.createElement("div");
        button.className = "header-dropdown-item--2_TNh";
        button.innerText = text;
        menu.appendChild(button);
        return button;
    }

    applyFix() {
        addStyle(`
            .${SCRIPT_NAME}_extLabel text, #workspace > div > svg.blocklyFlyout > g > g.blocklyBlockCanvas > g.blocklyFlyoutButton > text {
                fill: #8793b3;
                height: 12px;
                font-weight: 500;
                line-height: 12px;
                white-space: nowrap;
            }
        `);
    }
}

export const kitten = new KittenAdapter();
