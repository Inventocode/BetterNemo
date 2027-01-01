// 扩展导入按钮：挂在宿主菜单上，点击后弹出文件选择器安装 .cue.js 扩展。

import { log, error } from "../core/utils.js";
import { adapter } from "../adapters/index.js";
import { installExt } from "./install.js";

export async function openExtImport() {
    try {
        const [fileHandle] = await window.showOpenFilePicker({
            types: [
                {
                    description: "扩展文件（.cue.js / TurboWarp .js）",
                    accept: {
                        "text/javascript": [".cue.js", ".js"],
                    },
                },
            ],
            excludeAcceptAllOption: true,
            multiple: false,
        });
        const file = await fileHandle.getFile();
        const extCode = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(reader.error);
            reader.readAsText(file);
        });
        installExt(extCode);
    } catch (e) {
        // 用户取消选择不是错误
        if (e && e.name === "AbortError") return;
        error("导入扩展失败", e);
    }
}

export async function addExtImportBtn() {
    const btnText = "导入扩展";
    const extImportBtn = await adapter.addMenuButton(btnText);
    if (!extImportBtn) {
        error("无法添加扩展导入按钮");
        return undefined;
    }
    extImportBtn.onclick = () => openExtImport();
    return extImportBtn;
}
