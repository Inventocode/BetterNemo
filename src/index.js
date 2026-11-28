import { SCRIPT_NAME, env } from "./core/env.js";
import { log, error } from "./core/utils.js";
import "./ui/theme.js";
import "./features/expose.js";
import { main } from "./features/main.js";

console.log(`%cWelcome to ❤ ${SCRIPT_NAME} - Preview Ver ❤ o(*￣▽￣*)ブ`, "color:#ea80fc;");
log("env", env);

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
        main().catch(error);
    });
} else main().catch(error);
