// 作品配置弹窗（MDUI 非全屏对话框）。
// 配置项完全由 WORK_CONFIG_SCHEMA 驱动，新增配置项只改 schema。

import { log } from "../core/utils.js";
import { adapter } from "../adapters/index.js";
import { ensureStyles } from "./styles.js";
import {
    WORK_CONFIG_SCHEMA,
    getWorkConfig,
    setWorkConfigItem,
    resetWorkConfig,
} from "../features/work-config.js";

let dialogEl = null;

function getDialog() {
    if (dialogEl && document.body.contains(dialogEl)) return dialogEl;
    ensureStyles("workConfig");
    document.body.insertAdjacentHTML(
        "beforeend",
        `<mdui-dialog class="cuel-work-config" headline="作品配置" icon="settings" close-on-overlay-click close-on-esc>
    <div class="cuel-work-config__body"></div>
    <div slot="action" class="cuel-work-config__actions">
      <mdui-button variant="text" class="cuel-work-config__reset">恢复默认</mdui-button>
      <mdui-button variant="filled" class="cuel-work-config__ok">完成</mdui-button>
    </div>
  </mdui-dialog>`,
    );
    dialogEl = document.body.querySelector(".cuel-work-config");
    if (!dialogEl) return null;
    dialogEl.querySelector(".cuel-work-config__reset").addEventListener("click", () => {
        resetWorkConfig();
        renderConfig(dialogEl);
    });
    const close = () => {
        renderConfig(dialogEl);
        dialogEl.open = false;
    };
    dialogEl.querySelector(".cuel-work-config__ok").addEventListener("click", close);
    // 点击遮罩或按 Esc 由 mdui 自己关闭，无需额外处理
    return dialogEl;
}

function renderConfig(dialog) {
    const body = dialog.querySelector(".cuel-work-config__body");
    if (!body) return;
    const config = getWorkConfig();
    body.innerHTML = "";
    for (const section of WORK_CONFIG_SCHEMA) {
        const sectionEl = document.createElement("div");
        sectionEl.className = "cuel-work-config__section";
        const title = document.createElement("div");
        title.className = "cuel-work-config__section-title";
        title.textContent = section.title || "";
        sectionEl.appendChild(title);

        for (const item of section.items || []) {
            const row = document.createElement("div");
            row.className = "cuel-work-config__row";
            const label = document.createElement("div");
            label.className = "cuel-work-config__label";
            label.textContent = item.label || item.key;
            row.appendChild(label);

            const control = document.createElement("div");
            control.className = "cuel-work-config__control";
            const value = config[item.key];

            if (item.type === "switch") {
                const sw = document.createElement("mdui-switch");
                sw.checked = !!value;
                sw.addEventListener("change", () => {
                    setWorkConfigItem(item.key, !!sw.checked);
                });
                control.appendChild(sw);
            } else if (item.type === "switch-number") {
                const sw = document.createElement("mdui-switch");
                sw.checked = !!value?.enabled;
                const input = document.createElement("mdui-text-field");
                input.className = "cuel-work-config__number";
                input.setAttribute("type", "number");
                input.setAttribute("variant", "outlined");
                input.setAttribute("min", String(item.min ?? 1));
                input.setAttribute("max", String(item.max ?? 1000000));
                input.setAttribute("step", String(item.step ?? 1));
                input.value = String(value?.value ?? item.value ?? 300);
                input.disabled = !sw.checked;

                const commit = () => {
                    setWorkConfigItem(item.key, { enabled: !!sw.checked, value: input.value });
                    const normalized = getWorkConfig()[item.key];
                    input.value = String(normalized?.value ?? item.value ?? 300);
                };
                sw.addEventListener("change", () => {
                    input.disabled = !sw.checked;
                    commit();
                });
                input.addEventListener("input", () => {
                    if (!sw.checked) return;
                    setWorkConfigItem(item.key, { enabled: true, value: input.value });
                });
                input.addEventListener("change", commit);
                input.addEventListener("blur", commit);

                control.appendChild(sw);
                control.appendChild(input);
            } else {
                continue;
            }
            row.appendChild(control);
            sectionEl.appendChild(row);
        }
        body.appendChild(sectionEl);
    }
}

/** 打开作品配置弹窗 */
export function openWorkConfig() {
    const dialog = getDialog();
    if (!dialog) return;
    renderConfig(dialog);
    dialog.open = true;
}

/** 创建弹窗并向宿主菜单注入「作品配置」入口（排在扩展商城之后） */
export async function extWorkConfig() {
    getDialog();
    const btnText = "作品配置";
    try {
        const btn = await adapter.addMenuButton(btnText);
        if (btn) btn.addEventListener("click", openWorkConfig);
        else log("当前环境没有可注入的作品配置菜单项");
        return btn;
    } catch (e) {
        log("添加作品配置菜单项失败", e);
        return undefined;
    }
}
