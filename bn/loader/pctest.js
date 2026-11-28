// 电脑端测试编辑器时隐藏舞台（仅测试环境生效）。

import { PLAYER, isPCTestEnv } from "./env.js";

export function initPCTestHide() {
if (!PLAYER && isPCTestEnv()) {
    setInterval(() => {
        if (document.querySelector("#theatre_container")) {
            document.querySelector("#theatre_container").style.display = "none";
        }
    }, 100);
}
}
