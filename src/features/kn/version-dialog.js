// KittenN 版本提醒弹窗。
//
// 这个弹窗复刻宿主自己的 KittenNVersion 弹窗：外框用脚本的 .cuel-dialog 系列类，
// 内部结构与排版沿用宿主 CSS-module 类名（KittenNVersion_*），因此没有额外的内联样式。

import { SCRIPT_NAME } from "../../core/env.js";
import { getElement } from "../../core/utils.js";

const WRAPPER_CLS = `${SCRIPT_NAME}KnVersion`;

/**
 * 在宿主弹窗容器里插入「当前版本 / 上次版本」提醒。
 * @param {string} version 当前宿主版本
 * @param {string} last 上次记录的宿主版本
 */
export async function showKnVersionDialog(version, last) {
    const container = await getElement("#DialogContainer");
    container.insertAdjacentHTML(
        "beforeend",
        `<div class="cuel-dialog cuel-knver ${WRAPPER_CLS} KittenNVersion_wrapper__Gd3xK enter-done">
            <div class="cuel-dialog__close ${WRAPPER_CLS}__close KittenNVersion_closeButton__h3KtN"><i class="IconFont_wrapper__FPeRA"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_close"></use></svg></i></div>
            <div class="KittenNVersion_container__ByGXd">
                <div class="KittenNVersion_right__Ws8k6">
                    <div class="KittenNVersion_rightContent__npwS4">
                        <div class="KittenNVersion_header__rqn-A">KittenN 新版本提醒</div>
                        <div class="KittenNVersion_content__6aVfp">
                            <div class="KittenNVersion_contentItem__xZhow"><i class="IconFont_wrapper__FPeRA KittenNVersion_iconWrapper__Adswj"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_point"></use></svg></i><div class="KittenNVersion_textWrapper__9XIWE">当前版本：${version}</div></div>
                            <div class="KittenNVersion_contentItem__xZhow"><i class="IconFont_wrapper__FPeRA KittenNVersion_iconWrapper__Adswj"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_point"></use></svg></i><div class="KittenNVersion_textWrapper__9XIWE">上次版本：${last}</div></div>
                        </div>
                        <div class="KittenNVersion_bottom__rL53H"><a target="_blank" rel="noopener noreferrer" class="KittenNVersion_textWrapper__9XIWE" href="https://github.com/BetterNemo-Team/TanyueKn_OfflinePackage_Getter/issues">探月离线包更新<i class="IconFont_wrapper__FPeRA KittenNVersion_chevronRigth__mDmNl"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_chevron-right"></use></svg></i></a></div>
                    </div>
                </div>
            </div>
        </div>
        <div class="${SCRIPT_NAME} Mask_maskDialogWrapper__xpI4Z">
            <div class="Mask_maskDialog__YAj4V enter-done"></div>
        </div>`,
    );
    const dialog = await getElement(`.${WRAPPER_CLS}`);
    const mask = await getElement(`div.${SCRIPT_NAME}.Mask_maskDialogWrapper__xpI4Z`);
    if (!dialog || !mask) return;
    dialog.querySelector(`.${WRAPPER_CLS}__close`).addEventListener("click", () => {
        dialog.remove();
        mask.remove();
    });
}
