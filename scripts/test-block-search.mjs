import assert from "node:assert/strict";

// 回归测试：快速添加积木的搜索（中文 / 全拼 / 缩写 / 类型 / 多音字）。
// 只测纯函数，不碰 DOM；拼音依赖 Intl.Collator 的 zh-CN 排序，Node 自带 full-icu 即可。

globalThis.document = { querySelector: () => null, createElement: () => ({ style: {}, dataset: {} }) };
globalThis.location = { host: "kn.codemao.cn", hostname: "kn.codemao.cn", pathname: "/editor" };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis;

const { createEntry, searchEntries, buildVariableEntries } = await import("../src/features/kn/block-search.js");

// 模拟宿主块注册表（变量/函数条目要靠它挑类型）
window.Blockly = { Blocks: { variables_get: {}, variables_set: {}, change_variable: {}, procedures_2_callnoreturn: {}, procedures_2_callreturn: {} } };

const BLOCKS = [
    ["motion_movesteps", "移动 %1 步"],
    ["motion_turnright", "右转 %1 度"],
    ["motion_movesteps10", "移动 10 步"],
    ["motion_rotate", "旋转 %1 度"],
    ["control_repeat", "重复执行 %1 次"],
    ["control_if", "如果 %1 那么"],
    ["looks_say", "说 %1"],
    ["bounce", "碰到边缘就反弹"],
    ["operator_add", "1 + 1"],
];
const entries = BLOCKS.map(([type, label]) => createEntry(type, label));

/** 取搜索结果的积木类型列表 */
const types = query => searchEntries(entries, query).map(hit => hit.entry.type);
const first = query => types(query)[0];

// 1. 中文子串
assert.equal(first("旋转"), "motion_rotate");
assert.equal(first("移动"), "motion_movesteps", "更短的标签应排在前面（步数 < 10 步）");

// 2. 类型名
assert.equal(first("motion_turnright"), "motion_turnright");
assert.equal(first("repeat"), "control_repeat");

// 3. 全拼
assert.equal(first("xuanzhuan"), "motion_rotate", "xuanzhuan 应命中「旋转」");
assert.equal(first("yidong"), "motion_movesteps", "拼音命中排在与中文同名的积木之后");

// 4. 缩写
assert.equal(first("xz"), "motion_rotate", "xz 应命中「旋转」");
assert.equal(first("pdby"), "bounce", "pdby 应命中「碰到边缘就反弹」");

// 5. 多音字：重复执行 支持 chongfu / zhongfu 两种读法
assert.ok(types("chongfu").includes("control_repeat"), "chongfu 应命中「重复执行」");
assert.ok(types("zhongfu").includes("control_repeat"), "zhongfu 也应命中「重复执行」");
assert.ok(types("cfzx").includes("control_repeat"), "cfzx 缩写应命中「重复执行」");

// 6. 拼音与数字混排
assert.equal(first("yd10"), "motion_movesteps10", "yd10 应命中「移动 10 步」");

// 7. 下拉框内容参与匹配：搜「隐藏」能找到带该选项的积木
{
    const withOptions = [createEntry("t_show", "将 显示 设为", { options: ["显示", "隐藏"] })];
    assert.equal(searchEntries(withOptions, "隐藏")[0].entry.type, "t_show", "下拉框选项文案应可被搜索");
    assert.equal(searchEntries(withOptions, "yincang")[0]?.entry.type, "t_show", "下拉框选项的拼音也应可被搜索");
}

// 8. 无匹配 → 当作变量名：生成变量相关条目
{
    const entries = buildVariableEntries("分数");
    assert.equal(entries.length, 3, "应生成 读取 / 设置 / 增加 三条变量条目");
    assert.deepEqual(entries.map(entry => entry.type), ["variables_get", "variables_set", "change_variable"]);
    assert.equal(entries[1].label, "将 分数 设为 0");
    assert.equal(entries[1].fields.VAR, "分数", "插入时要带变量名字段");
    assert.equal(searchEntries(entries, "fenshu")[0].entry.kind, "variable", "变量名应支持拼音搜索");
}

// 9. 中文 + 拼音同时可用，且不误伤
assert.deepEqual(types("zzzzz"), [], "无匹配时返回空");
assert.equal(searchEntries(entries, "  ").length, entries.length, "空查询返回全部");

console.log("快速添加积木搜索回归测试通过：中文 / 类型 / 全拼 / 缩写 / 多音字");
