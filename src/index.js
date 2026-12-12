import { SCRIPT_NAME, env } from "./core/env.js";
import { log, error } from "./core/utils.js";
import "./ui/theme.js";
import { ensureStyles } from "./ui/styles.js";
import "./features/expose.js";
import { main } from "./features/main.js";

// 统一注入脚本自绘 UI 的样式（积木搜索 / 弹窗 / 商城 / 宿主补丁），必须在 UI 创建前完成
ensureStyles();

console.log(`%cWelcome to ❤ ${SCRIPT_NAME} - Preview Ver ❤ o(*￣▽￣*)ブ`, "color:#ea80fc;");
log("env", env);

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
        main().catch(error);
    });
} else main().catch(error);
