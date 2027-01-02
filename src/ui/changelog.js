// 脚本更新说明：文案 + 渲染 + 更新弹窗。
//
// 从 main.js 抽出来：更新说明每个版本都在长，和启动流程混在一起会让入口无法阅读。
// 文案格式（一行一条）：
//   `# 2026.12.12`        日期标题行
//   `新增 xxx`            带类型标签的条目，前缀取「新增 / 更新 / 修复」三者之一
//   其它任意文字          无标签条目

import { SCRIPT_NAME } from "../core/env.js";
import { storage, getElement } from "../core/utils.js";
import { UPDATE_BANNER } from "./assets/update-banner.js";
import { UPDATE_DIALOG_CLS } from "./styles.js";
import { isWorkConfigEnabled } from "../features/work-config.js";

/** 当前版本的更新说明（与 storage 里的 UPDATE_DESC 比对，变化时弹一次） */
export const SCRIPT_UPDATE_DESC = `
# 2026.12.17
新增 [KN] 积木调试扩展积木C口支持
新增 [KN] 播放器扩展积木C口运行支持
修复 [KN] 部分C口积木的编译错误
新增 [KN] 扩展积木C口输入支持
# 2026.12.13
修复 [KN] 扩展积木转文本支持
# 2026.12.12
修复 [KN] 画板、背包等界面无法打开
新增 [KN] 移动端适配
更新 [KN] 积木快速搜索优化
# 2026.11.22
修复 [KN] 更新 1.8.52 后无法检测更新
修复 [KN] 扩展无法被保存到作品中
# 2026.8.28
更新 [播放器] 扩展安装提示
修复 获取 Webpack Require 时 chunk 冲突
# 2026.8.27
更新 [KN] 积木快速搜索
更新 脚本更新提示
修复 [播放器] 图标异常
# 2026.8.24
修复 [播放器] 扩展无法获取画笔对象
新增 脚本更新提示`;

/** 类型标签 → 徽章配色类名 */
const TAG_CLASS = {
    新增: "cuel-note__tag--new",
    更新: "cuel-note__tag--update",
    修复: "cuel-note__tag--fix",
};

const DOT = `<i class="cuel-note__dot"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false" viewBox="0 0 1024 1024"><path d="M512 512m-213.333333 0a213.333333 213.333333 0 1 0 426.666666 0 213.333333 213.333333 0 1 0-426.666666 0Z" fill="#D9D9D9" p-id="10239"></path></svg></i>`;

/** 把更新说明文案渲染成 HTML（一行一条，带圆点与类型徽章） */
export function renderChangelog(text = SCRIPT_UPDATE_DESC) {
    return text
        .split("\n")
        .map(raw => {
            let text = raw;
            let dot = DOT;
            let tag = text.split(" ")[0];
            // 日期行：去掉 `# ` 前缀，也不画圆点
            if (tag === "#") ((text = text.slice(2)), (dot = ""));
            const tagClass = TAG_CLASS[tag];
            if (tagClass) ((text = text.slice(tag.length)), (tag = `<div class="cuel-note__tag ${tagClass}">${tag}</div>`));
            else tag = "";
            return `<div class="cuel-note">${dot}${tag}<div class="cuel-note__text KittenNVersion_textWrapper__9XIWE">${text}</div></div>`;
        })
        .join("");
}

/** 弹出「已更新」弹窗（窄屏隐藏横幅由 CSS 媒体查询处理） */
export async function showUpdateDialog(body = renderChangelog()) {
    const root = await getElement("#root");
    root.insertAdjacentHTML(
        "beforeend",
        `<div class="cuel-dialog ${UPDATE_DIALOG_CLS} ${SCRIPT_NAME}UpdateDialog">
            <div class="cuel-dialog__close ${SCRIPT_NAME}UpdateDialog__close"><i class="IconFont_wrapper__FPeRA"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false" viewBox="0 0 1024 1024"><path d="M270.378667 210.048l241.365333 241.322667 241.365333-241.322667a42.666667 42.666667 0 1 1 60.330667 60.330667l-241.322667 241.365333 241.322667 241.365333a42.666667 42.666667 0 1 1-60.330667 60.330667l-241.365333-241.322667-241.365333 241.322667a42.666667 42.666667 0 0 1-60.330667-60.330667l241.322667-241.365333-241.322667-241.365333a42.666667 42.666667 0 0 1 60.330667-60.330667z"></path></svg></i></div>
            <div class="${UPDATE_DIALOG_CLS}__body">
                <div class="${UPDATE_DIALOG_CLS}__banner"><img src="${UPDATE_BANNER}" alt="CUE Loader"></div>
                <div class="${UPDATE_DIALOG_CLS}__main">
                    <div class="${UPDATE_DIALOG_CLS}__title">CUE Loader 已更新！</div>
                    <div class="${UPDATE_DIALOG_CLS}__desc">${body}</div>
                </div>
            </div>
        </div>`,
    );
    const dialog = root.querySelector(`.${UPDATE_DIALOG_CLS}`);
    if (!dialog) return;
    dialog.querySelector(`.${SCRIPT_NAME}UpdateDialog__close`).onclick = () => dialog.remove();
}

/** 版本变化时弹一次更新说明（与 storage 中的上一版本文案比对） */
export async function maybeShowUpdateDialog() {
    // 作品配置「隐藏CUEL更新日志」开启时不弹，也不消耗本次版本的展示机会
    if (isWorkConfigEnabled("hideUpdateLog")) return;
    if (storage.get("UPDATE_DESC") === SCRIPT_UPDATE_DESC) return;
    storage.set("UPDATE_DESC", SCRIPT_UPDATE_DESC);
    await showUpdateDialog();
}
