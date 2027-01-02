// 移动端「更多功能」菜单（WebView 实现，样式复刻 KN 原生顶部菜单栏）。
// 原生只保留一个「更多功能」按钮，后续新增功能只需往 MORE_MENU_ITEMS 追加或调用
// registerMoreMenuItem()，无需再改 smali。

import { log, error } from "../core/utils.js";
import { ensureStyles } from "./styles.js";
import { openExtImport } from "../features/import.js";
import { openExtShop } from "./shop.js";
import { openWorkConfig } from "./work-config.js";

const ICON_IMPORT =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z"/></svg>';
const ICON_SHOP =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>';
const ICON_WORK_CONFIG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>';

/**
 * 菜单项列表：{ key, label, icon, action }
 * 新增按钮直接追加即可（或调用 registerMoreMenuItem）。
 */
export const MORE_MENU_ITEMS = [
    { key: "import", label: "导入扩展", icon: ICON_IMPORT, action: openExtImport },
    { key: "shop", label: "扩展商城", icon: ICON_SHOP, action: openExtShop },
    { key: "workconfig", label: "作品配置", icon: ICON_WORK_CONFIG, action: openWorkConfig },
];

/** 注册一个新的「更多功能」菜单项（相同 key 覆盖） */
export function registerMoreMenuItem(item) {
    if (!item || !item.key) return;
    const index = MORE_MENU_ITEMS.findIndex(entry => entry.key === item.key);
    if (index === -1) MORE_MENU_ITEMS.push(item);
    else MORE_MENU_ITEMS[index] = item;
}

let menuEl = null;

function ensureMenu() {
    if (menuEl && document.body.contains(menuEl)) return menuEl;
    ensureStyles("moreMenu");
    document.body.insertAdjacentHTML(
        "beforeend",
        `<div class="cuel-more-menu" role="presentation">
    <div class="cuel-more-menu__mask"></div>
    <div class="cuel-more-menu__bar" role="menu"></div>
  </div>`,
    );
    menuEl = document.body.querySelector(".cuel-more-menu");
    if (!menuEl) return null;
    menuEl.querySelector(".cuel-more-menu__mask").addEventListener("click", () => closeMoreMenu());
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && menuEl?.classList.contains("is-open")) closeMoreMenu();
    });
    return menuEl;
}

function renderMenu() {
    const bar = menuEl?.querySelector(".cuel-more-menu__bar");
    if (!bar) return;
    bar.innerHTML = "";
    for (const item of MORE_MENU_ITEMS) {
        const btn = document.createElement("div");
        btn.className = "cuel-more-menu__item";
        btn.setAttribute("role", "menuitem");
        btn.dataset.key = item.key || "";
        const icon = document.createElement("span");
        icon.className = "cuel-more-menu__icon";
        if (item.icon) icon.innerHTML = item.icon;
        const label = document.createElement("span");
        label.className = "cuel-more-menu__label";
        label.textContent = item.label || item.key;
        btn.appendChild(icon);
        btn.appendChild(label);
        btn.addEventListener("click", () => {
            closeMoreMenu();
            try {
                const result = item.action?.();
                if (result && typeof result.catch === "function") result.catch(error);
            } catch (e) {
                error("执行更多功能菜单项失败", item.key, e);
            }
        });
        bar.appendChild(btn);
    }
}

/** 打开「更多功能」菜单 */
export function openMoreMenu() {
    const el = ensureMenu();
    if (!el) return;
    log("打开更多功能菜单");
    renderMenu();
    el.classList.add("is-open");
}

/** 关闭「更多功能」菜单 */
export function closeMoreMenu() {
    menuEl?.classList.remove("is-open");
}
