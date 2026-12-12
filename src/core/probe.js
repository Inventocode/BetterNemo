// 宿主 webpack 模块探测：只读优先，绝不遍历执行全部模块工厂。
//
// 背景：`for (id of Object.keys(req.m)) req(id)` 会强制实例化全部模块工厂，
// 把还没加载的模块（背包、画板等 React 面板）按 id 顺序提前实例化。
// 一旦循环依赖在那一刻被错误截断，模块作用域里捕获到的组件就永久是 undefined，
// 宿主后续渲染时抛 React error #130（Element type is invalid，背包/画板打不开）。
//
// 所以这里只提供两条路径：
//   1. scanCachedModules：只读 req.c 里已实例化的模块，零副作用，常规路径；
//   2. probeFactories：按工厂源码静态过滤，只实例化命中的极少数模块，作为兜底。
//
// 为什么兜底探测不还原 req.c：探测到 heart / DialogApi 这类宿主单例后，
// 我们把引用缓存进了 store。若探测后把缓存删掉，宿主下次 require 会重新执行工厂、
// 造出第二个实例，钩子就挂到孤儿对象上（事件、弹窗、解释器全部失效）。
// 因此探测命中后保持宿主缓存原样，用「源码标记 + 延后探测」把影响面压到最小。

import { log } from "./utils.js";

function getCache(req) {
    try {
        return req && typeof req.c === "object" && req.c ? req.c : null;
    } catch (e) {
        return null;
    }
}

/**
 * 遍历已实例化的模块（不执行任何模块工厂）。
 * @param {Function} req webpack require
 * @param {(exportsValue: any, id: string) => any} visit 返回真值即停止，并作为结果返回
 * @returns {any} visit 的首个真值，或 undefined
 */
export function scanCachedModules(req, visit) {
    const cache = getCache(req);
    if (!cache || typeof visit !== "function") return undefined;
    for (const id of Object.keys(cache)) {
        const exportsValue = cache[id] ? cache[id].exports : undefined;
        if (exportsValue === undefined || exportsValue === null) continue;
        let result;
        try {
            result = visit(exportsValue, id);
        } catch (e) {}
        if (result) return result;
    }
    return undefined;
}

/**
 * 兜底探测：先用工厂源码做静态过滤，只实例化可能命中的模块。
 * 未命中的模块一律不执行；命中模块的依赖按 webpack 自身的深度优先顺序解析。
 * @param {Function} req webpack require
 * @param {{ sourceMatch?: (source: string, id: string) => boolean, visit: (exportsValue: any, id: string) => any }} options
 * @returns {any} visit 的首个真值，或 undefined
 */
export function probeFactories(req, { sourceMatch, visit } = {}) {
    let factories;
    try {
        factories = req && req.m;
    } catch (e) {
        factories = null;
    }
    if (!factories || typeof visit !== "function") return undefined;

    const cache = getCache(req);
    let probed = 0;
    try {
        for (const id of Object.keys(factories)) {
            // 已实例化的模块交给 scanCachedModules，这里不重复执行工厂
            if (cache && cache[id]) continue;
            const factory = factories[id];
            let source;
            try {
                source = typeof factory === "function" ? factory.toString() : "";
            } catch (e) {
                source = "";
            }
            if (sourceMatch && !sourceMatch(source, id)) continue;
            probed++;
            let exportsValue;
            try {
                exportsValue = req(id);
            } catch (e) {
                continue;
            }
            let result;
            try {
                result = visit(exportsValue, id);
            } catch (e) {}
            if (result) return result;
        }
    } finally {
        if (probed) log(`兜底探测了 ${probed} 个模块工厂`);
    }
    return undefined;
}
