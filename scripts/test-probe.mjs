import assert from "node:assert/strict";

// 回归测试：宿主 webpack 模块探测必须「只读优先、只实例化命中的少数工厂」。
//
// 事故背景：CUEL 曾用 `for (id of Object.keys(webpackReq.m)) webpackReq(id)` 遍历全部模块，
// 把还没加载的背包、画板等 React 面板按 id 顺序提前实例化；循环依赖在那一刻被错误的
// 入口顺序截断，面板模块作用域里捕获到的组件永久是 undefined，宿主渲染抛 React error #130。
//
// 这里用一个循环依赖的最小模型复现：如果再次有人改成全量遍历，本脚本会失败。

globalThis.document = { querySelector: () => null };
globalThis.location = { host: "kn.codemao.cn", hostname: "kn.codemao.cn", pathname: "/editor" };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };

const { scanCachedModules, probeFactories } = await import("../src/core/probe.js");

/** 构造一个 webpack 5 风格的 runtime：req(id) / req.c / req.m */
function createRuntime() {
    const factories = {};
    // 宿主单例：heart（barrel 模块，导出 runtime 实例）
    factories.heartModule = (module, exports) => {
        exports.cG = { instance: { heart: { core: { event_bus: {} } } } };
    };
    // 面板组件：模块作用域捕获 index 的 default —— 循环依赖下最脆弱的位置
    factories.panel = (module, exports, req) => {
        const index = req("index");
        exports.Captured = index.default;
        exports.Box = function Box() {};
        exports.default = exports.Box;
    };
    // 面板入口：把 panel 的组件再导出（自然的加载入口）
    factories.index = (module, exports, req) => {
        const panel = req("panel");
        exports.default = panel.default;
    };
    // 与探测目标无关的大量模块，模拟「全量遍历」时的噪音
    for (let i = 0; i < 200; i++) {
        factories["lib" + i] = (module, exports) => {
            exports.default = function Component() {};
        };
    }
    const cache = {};
    const req = id => {
        if (cache[id]) return cache[id].exports;
        const module = { exports: {} };
        cache[id] = module;
        factories[id](module, module.exports, req);
        return module.exports;
    };
    req.c = cache;
    req.m = factories;
    return req;
}

const pickHeart = exportsValue => exportsValue?.cG?.instance?.heart?.core;

// 1. 只读扫描不实例化任何模块
{
    const req = createRuntime();
    let visited = 0;
    scanCachedModules(req, () => {
        visited++;
        return false;
    });
    assert.equal(Object.keys(req.c).length, 0, "scanCachedModules 不应实例化任何模块");
    assert.equal(visited, 0, "空缓存时不应有访问");
}

// 2. 兜底探测只实例化源码命中标记的模块，其余模块（尤其面板）一个都不碰
{
    const req = createRuntime();
    const core = probeFactories(req, {
        sourceMatch: source => source.includes("heart:"),
        visit: pickHeart,
    });
    assert.ok(core, "应能从命中模块里取到 heart");
    assert.deepEqual(Object.keys(req.c), ["heartModule"], "只应实例化命中的模块，面板与 200 个无关模块都不能被提前执行");
    assert.equal(req.c.panel, undefined, "面板模块不能被提前实例化（否则循环依赖被截断，React error #130）");
}

// 3. 命中模块保持在宿主缓存里：宿主再次 require 拿到的必须是同一个实例
{
    const req = createRuntime();
    const core = probeFactories(req, { sourceMatch: () => true, visit: pickHeart });
    assert.ok(core);
    const again = req("heartModule");
    assert.equal(again.cG.instance.heart.core, core, "宿主单例身份必须稳定，否则钩子会挂到孤儿对象上");
}

// 4. 已实例化的模块只走只读扫描，兜底探测不重复执行工厂
{
    const req = createRuntime();
    const heartModule = req("heartModule");
    const probed = [];
    probeFactories(req, {
        visit: (exportsValue, id) => void probed.push(id),
    });
    assert.equal(probed.includes("heartModule"), false, "已实例化模块不应被再次执行");
    assert.equal(req.c.heartModule.exports, heartModule, "原有缓存条目应保持不变");
}

// 5. 宿主按自己的入口加载面板时，组件必须完整（全量遍历下这里是 undefined）
{
    const req = createRuntime();
    const index = req("index");
    assert.equal(typeof index.default, "function", "面板组件应能被宿主正常取到（否则 React error #130）");
}

console.log("探测回归测试通过：只读优先、只实例化命中模块、面板不被提前执行");
