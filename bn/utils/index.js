// BetterNemo 的 BN 运行时工具层入口（原单体 utils.js，现已拆分为本目录）。
// 负责：等待宿主就绪的探针、积木/解释器/事件注册 API、原生桥接劫持。

import "./state.js";
import {
    waitHook,
    waitGetGlobal,
    isBlocklyLoaded,
    isBlocklyMainworkspaceLoaded,
    isToolboxLoaded,
    isElementLoaded,
    isRunmgrHooked,
} from "./wait.js";
import { regToolbox, str2xml, regDomainFunction, rewriteDomainFunction } from "./blocks.js";
import { regAction, regSimpleEvent, checkRootBlock } from "./actions.js";
import { getEventParams, defineEventParam } from "./params.js";
import { regBlocks, emitSimpleEvent } from "./register.js";
import { hijackNative, experimentalConfig } from "./native.js";

// 兼容性全局导出：历史扩展可能直接调用这些名字，不要删
Object.assign(window, {
    waitHook,
    waitGetGlobal,
    isBlocklyLoaded,
    isBlocklyMainworkspaceLoaded,
    isToolboxLoaded,
    isElementLoaded,
    isRunmgrHooked,
    regToolbox,
    str2xml,
    regDomainFunction,
    rewriteDomainFunction,
    regAction,
    regSimpleEvent,
    checkRootBlock,
    getEventParams,
    defineEventParam,
    regBlocks,
    emitSimpleEvent,
    experimentalConfig,
});

// 原生桥接劫持（作品数据注入 / 扩展导入），与原实现一样立即启动
hijackNative();
