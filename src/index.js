import { SCRIPT_NAME, env } from "./core/env.js";
import { log, error } from "./core/utils.js";
import "./ui/theme.js";
import { ensureStyles } from "./ui/styles.js";
import "./features/expose.js";
import { main } from "./features/main.js";
import { hijackXhrReq } from "./features/workdata.js";

// 统一注入脚本自绘 UI 的样式（积木搜索 / 弹窗 / 商城 / 宿主补丁），必须在 UI 创建前完成
ensureStyles();
// 尽早劫持 XHR：Nemo/K3/K4 播放器在 defer 宿主脚本里就会请求作品数据，
// 不能等到 DOMContentLoaded 才挂拦截（main() 里的调用是幂等的）。
hijackXhrReq();

console.log(`%cWelcome to ❤ ${SCRIPT_NAME} - Preview Ver ❤ o(*￣▽￣*)ブ`, "color:#ea80fc;");
log("env", env);

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
        main().catch(error);
    });
} else main().catch(error);
