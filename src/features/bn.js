import { exts } from "../core/store.js";
import { log } from "../core/utils.js";
import { extDataKey } from "./workdata.js";
import { installExt } from "./install.js";
import { WORK_CONFIG_KEY, getSerializableWorkConfig, loadWorkConfig, resumeWorkAutoRun } from "./work-config.js";

    async function betterNemo() {
        BN_CUEL_BRIDGE.CUE_EXTS = exts;
        BN_CUEL_BRIDGE.installExt = installExt;
        // 供 bn/utils/native.js 存档时读取当前作品配置（非枚举，不改变桥对象既有形状）
        try {
            Object.defineProperty(BN_CUEL_BRIDGE, "getWorkConfig", {
                value: getSerializableWorkConfig,
                configurable: true,
                enumerable: false,
            });
        } catch (e) {
            BN_CUEL_BRIDGE.getWorkConfig = getSerializableWorkConfig;
        }
        function applyWorkExtData() {
            const workData = BN_CUEL_BRIDGE.WORK_EXT_DATA;
            if (!workData || typeof workData !== "object") {
                loadWorkConfig(null);
                return;
            }
            const extData = workData[extDataKey];
            const hasExt = !!(extData && typeof extData === "object" && Object.keys(extData).length);
            loadWorkConfig(workData[WORK_CONFIG_KEY] || null, { holdAutoRun: hasExt });
            if (!hasExt) {
                resumeWorkAutoRun();
                return;
            }
            const tasks = Object.keys(extData).map(key => {
                log("安装扩展", extData[key].title);
                return installExt(extData[key]._sourceCode, true, key);
            });
            Promise.allSettled(tasks).then(() => resumeWorkAutoRun());
        }
        if (BN_CUEL_BRIDGE.WORK_EXT_DATA === null) BN_CUEL_BRIDGE.on("workExtDataLoaded", applyWorkExtData);
        else applyWorkExtData();
    }
export { betterNemo };
