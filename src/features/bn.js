import { exts } from "../core/store.js";
import { log } from "../core/utils.js";
import { extDataKey } from "./workdata.js";
import { installExt } from "./install.js";

    async function betterNemo() {
        BN_CUEL_BRIDGE.CUE_EXTS = exts;
        BN_CUEL_BRIDGE.installExt = installExt;
        function installAll() {
            const extData = BN_CUEL_BRIDGE.WORK_EXT_DATA[extDataKey];
            if (!extData) return;
            Object.keys(extData).forEach(key => {
                log("安装扩展", extData[key].title);
                installExt(extData[key]._sourceCode, true, key);
            });
        }
        if (BN_CUEL_BRIDGE.WORK_EXT_DATA === null) BN_CUEL_BRIDGE.on("workExtDataLoaded", installAll);
        else installAll();
    }
export { betterNemo };
