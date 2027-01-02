import { SCRIPT_NAME, env } from "./core/env.js";
import { log, error } from "./core/utils.js";
import "./ui/theme.js";
import { ensureStyles } from "./ui/styles.js";
import "./features/expose.js";
import { main } from "./features/main.js";
import { hijackXhrReq, hijackFetchReq } from "./features/workdata.js";

// 尽早劫持 XHR / fetch：Nemo/K3/K4 播放器在 defer 宿主脚本里就会请求作品数据，
// 且 KN Next 的 API 客户端可能在模块求值阶段就绑定 fetch，
// 所以脚本以 document-start 注入时必须在 DOM 就绪前挂好拦截（两个调用都是幂等的）。
hijackXhrReq();
hijackFetchReq();

function boot() {
    // 统一注入脚本自绘 UI 的样式（积木搜索 / 弹窗 / 商城 / 宿主补丁），必须在 UI 创建前完成
    ensureStyles();
    console.log(`%cWelcome to ❤ ${SCRIPT_NAME} - Preview Ver ❤ o(*￣▽￣*)ブ`, "color:#ea80fc;");
    log("env", env);
    main().catch(error);
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
} else boot();
