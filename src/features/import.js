// 扩展导入按钮：挂在宿主菜单上，点击后弹出文件选择器安装 .cue.js 扩展。

import { log, error } from "../core/utils.js";
import { adapter } from "../adapters/index.js";
import { installExt } from "./install.js";

export async function addExtImportBtn() {
    const btnText = "导入扩展";
    const extImportBtn = await adapter.addMenuButton(btnText);
    if (!extImportBtn) {
        error("无法添加扩展导入按钮");
        return;
    }
    extImportBtn.onclick = async () => {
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
        const reader = new FileReader();
        reader.onload = async () => {
            const extCode = reader.result;
            installExt(extCode);
        };
        reader.readAsText(file);
    };
}
