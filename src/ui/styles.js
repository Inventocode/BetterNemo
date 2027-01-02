// CUEL 统一样式表。
//
// 这里集中所有自绘 UI 的 CSS：积木搜索面板、更新弹窗、扩展信任弹窗、扩展商城、Toast，
// 以及与宿主无关的补丁样式（adapter.applyFix）。业务模块只负责「用哪个类名」和
// 「何时注入」，不再各自拼 CSS 字符串。
//
// 约定：
//   * `cuel-` 前缀是本脚本自己的类名；`KittenNVersion_*` / `TitleButton_*` 等是宿主类名，
//     复刻宿主 DOM 时会同时挂着，用来继承宿主排版。
//   * 颜色、圆角、层级统一走 :root 上的 `--cuel-*` 变量（`:root` 里的宿主变量作兜底）。
//   * 依赖运行期数据的样式（扩展分类图标等）用 `injectStyle()` 追加，仍走同一个 <style>。
//   * `src/ui/theme.js`（mdui 主题变量）是第三方产物，保持原样，不走这里。

import { SCRIPT_NAME } from "../core/env.js";
import { addStyle } from "../core/utils.js";

/** 积木搜索面板的类名前缀（styles 与 block-search 共用，避免两边各写一份字符串） */
export const SEARCH_CLS = "cuel-bsearch";
/** 更新弹窗根节点类名 */
export const UPDATE_DIALOG_CLS = "cuel-update-dialog";
/** 扩展信任弹窗根节点类名 */
export const EXT_DIALOG_CLS = "cuel-ext-dialog";

// ---------- 1. 设计变量与共用组件 ----------
const base = `
:root {
    --cuel-accent: #7b3db1;
    --cuel-link: #6536e8;
    --cuel-fg: rgba(0, 0, 0, 0.88);
    --cuel-fg-weak: rgba(0, 0, 0, 0.45);
    --cuel-line: rgba(0, 0, 0, 0.08);
    --cuel-bg: #fff;
    --cuel-radius: 24px;
    --cuel-radius-sm: 12px;
    --cuel-z-dialog: var(--z-index-modal, 1000);
    --cuel-z-search: 10000;
    --cuel-z-shop: 2398;
    --cuel-z-more-menu: 12000;
}

/* 居中浮层：更新弹窗 / 扩展信任弹窗 / KN 版本提醒共用 */
.cuel-dialog {
    box-sizing: border-box;
    pointer-events: auto;
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    margin: auto;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--cuel-bg);
    border-radius: var(--cuel-radius);
    color: var(--cuel-fg);
    font-size: 14px;
    z-index: calc(var(--cuel-z-dialog) + 10);
}
.cuel-dialog__close {
    position: absolute;
    top: 16px;
    right: 16px;
    display: flex;
    width: 24px;
    font-size: 24px;
    color: var(--T1, var(--cuel-fg));
    cursor: pointer;
}

/* 一条说明（更新日志 / 待安装扩展）：圆点 + 文案 */
.cuel-note {
    display: flex;
    margin-top: 10px;
}
.cuel-note__dot {
    font-size: 24px;
    margin-right: 10px;
    line-height: 0;
}
.cuel-note__text {
    color: #000;
    font-size: 16px;
    font-style: normal;
    font-weight: 400;
    line-height: 24px;
}
/* 更新日志的类型标签：新增 / 更新 / 修复 */
.cuel-note__tag {
    flex: 0 0 auto;
    height: 24px;
    padding: 0 8px;
    margin-right: 5px;
    border-radius: 10px;
    color: #fff;
    font-size: 14px;
    line-height: 24px;
}
.cuel-note__tag--new {
    background-color: green;
}
.cuel-note__tag--update {
    background-color: dodgerblue;
}
.cuel-note__tag--fix {
    background-color: orange;
}

/* KN 版本提醒：复刻宿主 KittenNVersion 弹窗，宿主类名负责内部排版，这里只定外框 */
.cuel-knver {
    width: 400px;
    height: 200px;
    z-index: var(--cuel-z-dialog);
}
`;

// ---------- 2. 积木快速搜索面板 ----------
const blockSearch = `
.${SEARCH_CLS} {
    position: fixed;
    z-index: var(--cuel-z-search);
    width: 300px;
    max-width: calc(100vw - 16px);
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    overflow: hidden;
    background: #ffffff;
    color: var(--cuel-fg);
    border: 1px solid var(--cuel-line);
    border-radius: var(--cuel-radius-sm);
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16), 0 1px 3px rgba(0, 0, 0, 0.08);
    font-family: inherit;
    font-size: 14px;
    line-height: 1.4;
    text-align: left;
    direction: ltr;
    animation: ${SEARCH_CLS}-in 120ms ease-out;
}
@keyframes ${SEARCH_CLS}-in {
    from { opacity: 0; transform: translateY(-4px) scale(0.98); }
    to { opacity: 1; transform: none; }
}
.${SEARCH_CLS} * {
    box-sizing: border-box;
}
.${SEARCH_CLS}__head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}
.${SEARCH_CLS}__icon {
    flex: none;
    width: 16px;
    height: 16px;
    color: var(--cuel-fg-weak);
}
.${SEARCH_CLS}__input {
    flex: 1;
    min-width: 0;
    padding: 0;
    border: 0;
    outline: 0;
    background: transparent;
    font: inherit;
    color: var(--cuel-fg);
}
.${SEARCH_CLS}__input::placeholder {
    color: rgba(0, 0, 0, 0.4);
}
.${SEARCH_CLS}__count {
    flex: none;
    font-size: 12px;
    color: var(--cuel-fg-weak);
}
.${SEARCH_CLS}__list {
    max-height: 340px;
    padding: 4px;
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
}
.${SEARCH_CLS}__list::-webkit-scrollbar {
    width: 6px;
}
.${SEARCH_CLS}__list::-webkit-scrollbar-thumb {
    border-radius: 3px;
    background: rgba(0, 0, 0, 0.16);
}
.${SEARCH_CLS}__item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 8px;
    border-radius: 8px;
    cursor: pointer;
}
.${SEARCH_CLS}__item.is-active {
    background: rgba(123, 61, 177, 0.1);
    box-shadow: inset 0 0 0 1px rgba(123, 61, 177, 0.18);
}
.${SEARCH_CLS}__thumb {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 118px;
    height: 36px;
}
.${SEARCH_CLS}__thumb svg,
.${SEARCH_CLS}__thumb img {
    display: block;
    max-width: 118px;
    max-height: 36px;
    width: auto;
    height: auto;
    -webkit-user-drag: none;
}
.${SEARCH_CLS}__thumb svg.${SEARCH_CLS}__thumb--tall,
.${SEARCH_CLS}__thumb img.${SEARCH_CLS}__thumb--tall {
    width: 118px;
    height: 36px;
    max-width: 118px;
    max-height: 36px;
}
.${SEARCH_CLS}__thumb--empty {
    width: 36px;
    height: 10px;
    border-radius: 5px;
    background: rgba(0, 0, 0, 0.06);
}
.${SEARCH_CLS}__label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    color: inherit;
}
.${SEARCH_CLS}__label b {
    font-weight: 600;
    color: var(--cuel-accent);
}
.${SEARCH_CLS}__foot {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 12px;
    border-top: 1px solid rgba(0, 0, 0, 0.06);
    font-size: 11px;
    color: var(--cuel-fg-weak);
}
.${SEARCH_CLS}__foot kbd {
    font: inherit;
    padding: 0 4px;
    border: 1px solid var(--cuel-line);
    border-radius: 4px;
    background: rgba(0, 0, 0, 0.04);
    color: rgba(0, 0, 0, 0.65);
}
.${SEARCH_CLS}__hint {
    padding: 22px 12px;
    text-align: center;
    color: var(--cuel-fg-weak);
}
.${SEARCH_CLS}__hint--inline {
    padding: 8px 8px 2px;
    margin-bottom: 2px;
    text-align: left;
    font-size: 12px;
    border-bottom: 1px dashed rgba(0, 0, 0, 0.06);
}
`;

// ---------- 3. 脚本更新弹窗 ----------
const updateDialog = `
.${UPDATE_DIALOG_CLS} {
    width: 70vw;
    height: 450px;
    min-width: 300px;
    max-height: 80vh;
}
.${UPDATE_DIALOG_CLS}__body {
    display: flex;
    flex-direction: row;
    overflow: hidden;
}
.${UPDATE_DIALOG_CLS}__banner {
    flex: none;
    width: 340px;
    height: 450px;
}
.${UPDATE_DIALOG_CLS}__banner img {
    display: block;
    width: 100%;
    height: 450px;
    max-width: 100%;
    object-fit: cover;
}
.${UPDATE_DIALOG_CLS}__main {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    width: calc(100% - 400px);
    margin: 24px;
}
.${UPDATE_DIALOG_CLS}__title {
    color: #000;
    font-size: 20px;
    letter-spacing: 2px;
    margin-bottom: 16px;
}
.${UPDATE_DIALOG_CLS}__desc {
    overflow: scroll;
}
/* 窄屏：隐藏横幅，正文占满（原实现是 resize 监听，这里交给媒体查询） */
@media (max-width: 700px) {
    .${UPDATE_DIALOG_CLS}__banner {
        display: none;
    }
    .${UPDATE_DIALOG_CLS}__main {
        width: calc(100% - 60px);
    }
}
`;

// ---------- 4. 作品扩展信任弹窗（播放器） ----------
const extDialog = `
.${EXT_DIALOG_CLS} {
    width: 50vw;
    height: 50vh;
    z-index: var(--cuel-z-dialog);
}
.${EXT_DIALOG_CLS}__main {
    display: flex;
    flex-direction: column;
    margin: 24px;
}
.${EXT_DIALOG_CLS}__title {
    color: #000;
    font-size: 20px;
    letter-spacing: 2px;
    margin-bottom: 16px;
}
.${EXT_DIALOG_CLS}__warn {
    color: red;
}
.${EXT_DIALOG_CLS}__list {
    height: 220px;
    padding-right: 24px;
    overflow-y: scroll;
}
.${EXT_DIALOG_CLS}__foot {
    position: absolute;
    right: 0;
    margin-right: 30px;
    font-size: 16px;
}
.${EXT_DIALOG_CLS}__foot--ok {
    bottom: 70px;
}
.${EXT_DIALOG_CLS}__foot--why {
    bottom: 30px;
}
.${EXT_DIALOG_CLS}__link {
    font-size: 16px;
    color: var(--cuel-link);
    cursor: pointer;
}
`;

// ---------- 5. 扩展商城（mdui） ----------
const shop = `
.cuel-shop {
    z-index: var(--cuel-z-shop);
}
/* 打开前保持隐藏；打开由 extShop() 加 is-open 类 */
.cuel-shop:not(.is-open) {
    display: none;
}
.cuel-shop__loading {
    position: absolute;
    top: calc(50% - 20px);
    left: calc(50% - 20px);
    z-index: calc(var(--cuel-z-shop) + 1);
    display: none;
}
.cuel-shop__loading.is-loading {
    display: block;
}
.cuel-shop__bar {
    position: absolute;
    left: 80px;
    padding: 15px;
}
.cuel-shop__rail {
    position: absolute;
    top: 0;
    left: 0;
}
.cuel-shop__cards {
    position: absolute;
    top: 64px;
    left: 100px;
    width: calc(100vw - 120px);
    max-height: calc(100vh - 120px);
    overflow-y: auto;
}
.cuel-shop__ok {
    position: absolute;
    bottom: 25px;
    right: 25px;
}
.cuel-shop__card {
    width: max(24vw, 250px);
    height: max(24vh, 150px);
    padding: 15px;
    margin: 8px;
}
.cuel-shop__card h3 {
    margin: 5px 0;
}
.cuel-shop__card p {
    font-size: 1rem;
}
.cuel-shop__card-check {
    position: absolute;
    bottom: 5px;
    right: 5px;
}
.cuel-shop__card.is-hidden {
    display: none;
}
`;

// ---------- 6. 作品配置弹窗（mdui） ----------
const workConfig = `
.cuel-work-config__body {
    width: min(78vw, 380px);
    max-height: 60vh;
    padding: 2px 0;
    overflow-y: auto;
}
.cuel-work-config__section + .cuel-work-config__section {
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid var(--cuel-line);
}
.cuel-work-config__section-title {
    margin-bottom: 4px;
    font-size: 13px;
    font-weight: 500;
    line-height: 20px;
    color: var(--cuel-fg-weak);
    letter-spacing: 0.04em;
}
.cuel-work-config__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 48px;
    padding: 4px 0;
}
.cuel-work-config__label {
    flex: 1 1 auto;
    min-width: 0;
    font-size: 14px;
    line-height: 1.35;
    color: var(--cuel-fg);
}
.cuel-work-config__control {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 10px;
}
.cuel-work-config__number {
    width: 110px;
}
.cuel-work-config__actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    width: 100%;
}
`;

// ---------- 7. 移动端「更多功能」菜单（复刻 KN 原生顶部菜单栏） ----------
const moreMenu = `
.cuel-more-menu {
    position: fixed;
    inset: 0;
    z-index: var(--cuel-z-more-menu, 12000);
    display: none;
    pointer-events: auto;
}
.cuel-more-menu.is-open {
    display: block;
}
.cuel-more-menu__mask {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
}
.cuel-more-menu__bar {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    box-sizing: border-box;
    width: 100%;
    min-height: 56px;
    padding: 10px 12px;
    overflow-x: auto;
    overflow-y: hidden;
    background: #6536e8;
    color: #fff;
    font-family: inherit;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
}
.cuel-more-menu__bar::-webkit-scrollbar {
    display: none;
}
.cuel-more-menu__item {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 14px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.16);
    color: #fff;
    font-size: 16px;
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
}
.cuel-more-menu__item:active {
    background: rgba(255, 255, 255, 0.26);
}
.cuel-more-menu__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    width: 20px;
    height: 20px;
    font-size: 20px;
    line-height: 0;
}
.cuel-more-menu__icon svg {
    display: block;
    width: 100%;
    height: 100%;
}
.cuel-more-menu__label {
    display: inline-block;
}
`;

// ---------- 8. Toast（antd message 复刻，仅非 KN 环境注入） ----------
const toast = `
/* 图标 sprite 宿主：不占位、不可见 */
.cuel-icon-sprite {position: absolute;overflow: hidden;}
/* 单条提示的外层容器：抵消 .ant-message 的 fixed，交给宿主的容器负责定位 */
.cuel-toast-item {position: static;}
.ant-message {font-feature-settings: "tnum","tnum";box-sizing: border-box;color: rgba(0,0,0,.85);font-size: 14px;font-variant: tabular-nums;left: 0;line-height: 1.5715;list-style: none;margin: 0;padding: 0;pointer-events: none;position: fixed;top: 8px;width: 100%;z-index: 1010}.ant-message-notice {padding: 8px;text-align: center}.ant-message-notice-content {background: #fff;border-radius: 2px;box-shadow: 0 3px 6px -4px rgba(0,0,0,.12),0 6px 16px 0 rgba(0,0,0,.08),0 9px 28px 8px rgba(0,0,0,.05);display: inline-block;padding: 10px 16px;pointer-events: all; border-radius: 12px;}.ant-message-success .anticon {color: #52c41a}.ant-message-error .anticon {color: #ff4d4f}.ant-message-warning .anticon {color: #faad14}.ant-message-info .anticon,.ant-message-loading .anticon {color: #1890ff}.ant-message .anticon {font-size: 16px;margin-right: 8px;position: relative;top: 1px}.ant-message-notice.ant-move-up-leave.ant-move-up-leave-active {animation-duration: .3s;animation-name: MessageMoveOut}@keyframes MessageMoveOut {0% {max-height: 150px;opacity: 1;padding: 8px}to {max-height: 0;opacity: 0;padding: 0}}.ant-message-rtl,.ant-message-rtl span {direction: rtl}.ant-message-rtl .anticon {margin-left: 8px;margin-right: 0}.IconFont_wrapper__FPeRA {-webkit-font-smoothing: antialiased;color: inherit;display: inline-block;font-style: normal;line-height: 0;text-align: center;text-rendering: optimizeLegibility;text-transform: none;vertical-align: -.125em; font-size: 24px;}
`;

// ---------- 9. 宿主补丁（各 adapter 的 applyFix 共用） ----------
const fixes = `
/* Kitten3：扩展分类名文字色 */
.${SCRIPT_NAME}_extLabel text,
#workspace > div > svg.blocklyFlyout > g > g.blocklyBlockCanvas > g.blocklyFlyoutButton > text {
    fill: #8793b3;
    height: 12px;
    font-weight: 500;
    line-height: 12px;
    white-space: nowrap;
}
/* KittenN：扩展导入菜单项 hover */
li.cuel-ext-import-btn:hover {
    background-color: var(--B2) !important;
}
/* KittenN：下拉框描边修正（原来显示成实心白块） */
g.blocklyEditable.blocklyFieldDropdown > rect {
    stroke-width: 1;
    fill: rgb(255, 255, 255);
    fill-opacity: 0.1;
    stroke: rgb(0, 0, 0);
    stroke-opacity: 0.1;
}
/* Kitten4：扩展菜单项内容容器（原为内联 display:flex） */
.cuel-menu-item-wrap {
    display: flex;
}
/* KittenN：扩展分类标题里的分隔点与类型名（宿主 TitleButton 排版内） */
.cuel-ext-title__sep {
    color: rgb(192, 202, 230);
}
.cuel-ext-title__type {
    color: rgb(192, 202, 230);
    margin-top: 0;
    font-size: 12px;
}
/* TurboWarp 扩展分类：不用图标，改为扩展名文字（窄工具栏内折行显示） */
[id^="ext_TW_"] .blocklyTreeIcon {
    display: none;
}
[id^="ext_TW_"] .blocklyTreeLabel {
    font-size: 10px;
    line-height: 1.15;
    text-align: center;
    word-break: break-all;
    max-height: 44px;
    overflow: hidden;
}
`;

// ---------- 10. KN Next（knn）：顶部「扩展」下拉菜单 ----------
// 触发按钮直接复用宿主顶部栏的 .kn-btn--header-slot，下拉复用 .kn-menu / .kn-menu__item / .kn-menu__list，
// 颜色、圆角、阴影、字体全部走 KN Next 自己的 --B1/--T3/--S2/--kn-font-sans 变量，保证与「文件」菜单一致。
const knn = `
.cuel-knn-menu {position: relative;display: inline-flex;align-items: center;height: var(--header-height, 52px);flex-shrink: 0;}
.cuel-knn-menu__trigger svg {display: block;width: 24px;height: 24px;flex-shrink: 0;}
.cuel-knn-menu__dropdown.kn-menu {position: absolute;top: calc(100% + 2px);left: -4px;display: none;min-width: 168px;max-width: 260px;background: var(--B1, #f5f9ff);color: var(--T3, #51628c);box-shadow: var(--S2, 0 2px 8px rgba(41, 36, 99, 0.25));border-radius: 8px;padding: 6px 0;z-index: calc(var(--z-menu, 200) + 20);font-family: var(--kn-font-sans, inherit);outline: none;overflow: visible;}
.cuel-knn-menu.is-open .cuel-knn-menu__dropdown {display: block;}
.cuel-knn-menu__dropdown .kn-menu__list {max-height: calc(100vh - 80px);}
.cuel-knn-menu__item {width: 100%;}
.cuel-knn-menu__item .kn-menu__item-main {gap: 12px;}
.cuel-knn-menu__icon {display: inline-flex;align-items: center;justify-content: center;flex-shrink: 0;width: 18px;height: 18px;color: inherit;}
.cuel-knn-menu__icon svg {display: block;width: 18px;height: 18px;}
.cuel-knn-menu__proxy {display: none !important;}
`;

const CHUNKS = { base, blockSearch, updateDialog, extDialog, shop, workConfig, moreMenu, toast, fixes, knn };
/** 默认随脚本启动注入的块（toast 依赖 ant-message，按环境由 toast 自己按需注入） */
const DEFAULT_CHUNKS = ["base", "blockSearch", "updateDialog", "extDialog", "shop", "fixes"];

const injected = new Set();

/**
 * 注入样式块（幂等，重复调用不会重复写 CSS）。
 * @param {...string} names 块名；不传则注入 DEFAULT_CHUNKS
 */
export function ensureStyles(...names) {
    const list = names.length ? names : DEFAULT_CHUNKS;
    const pending = [];
    for (const name of list) {
        if (injected.has(name) || !CHUNKS[name]) continue;
        injected.add(name);
        pending.push(CHUNKS[name]);
    }
    if (pending.length) addStyle(pending.join("\n"));
}

/** 追加一段动态样式（依赖运行期数据，无法预先写死） */
export function injectStyle(css) {
    addStyle(css);
}

/**
 * Kitten3 扩展分类的图标样式：分类名与图标都来自扩展自身，只能运行期拼。
 * @param {{title?: string, icon?: {normal?: string, selected?: string}}} ext
 */
export function kitten3CategoryStyle(ext) {
    return `.blocklyToolboxDiv [role="treeitem"][category-name="${ext?.title}"] .blocklyTreeIcon {
    background: url(${ext?.icon?.normal});width:24px;height:24px;background-size:contain;}
    .blocklyToolboxDiv [role="treeitem"][category-name="${ext?.title}"][aria-selected="true"] .blocklyTreeIcon {
    background: url(${ext?.icon?.selected});width:24px;height:24px;background-size:contain;}`;
}
