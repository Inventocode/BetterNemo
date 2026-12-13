import assert from "node:assert/strict";

// 回归测试：KN 文本互转（积木转文本 / 文本转积木）的配置生成。
// 只测纯函数 buildExtEntries，不碰宿主 webpack 与 Blockly。

globalThis.document = { querySelector: () => null, createElement: () => ({ style: {}, dataset: {} }) };
globalThis.location = { host: "kn.codemao.cn", hostname: "kn.codemao.cn", pathname: "/editor" };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis;

const { buildExtEntries, sweepExtBlocks } = await import("../src/features/kn/block-text.js");
const { exts } = await import("../src/core/store.js");

const ext = { type: "demo", title: "演示扩展", _blocks: [] };
const build = blocks => buildExtEntries({ ...ext, _blocks: blocks });

// 1. 方法积木：message0 去占位符即关键字，String 输入带 defaultValue
{
    const result = build([
        { type: "ext_demo_print", message0: "打印 %1", args0: [{ type: "input_value", name: "text", check: "String", value: "你好" }] },
    ]);
    assert.deepEqual(Object.keys(result.entries), ["demo_打印"]);
    assert.equal(result.chineseNameDict["demo_打印"], "ext_demo_print");
    const config = result.entries["demo_打印"];
    assert.equal(config.type, "ext_demo_print");
    assert.deepEqual(config.args, [
        {
            type: "input_value",
            name: "text",
            check: "String",
            defaultValue: { type: "text", is_shadow: true, fields: { TEXT: "你好" }, is_output: true },
        },
    ]);
    // 没有 output 的积木不进 returnValues
    assert.deepEqual(result.returnValues, []);
}

// 1.1 方向回归：宿主 getJsonConfig(type) = blocksOptions[反转(chineseNameDict)[type]]，
//     字典必须是「关键字 → type」，写反了就会变成「xxx 属于未知指令」（真机上踩过）
{
    const result = build([{ type: "ext_demo_print", message0: "打印 %1", args0: [] }]);
    const invert = dict => Object.fromEntries(Object.entries(dict).map(([key, value]) => [value, key]));
    const keywordOf = type => invert(result.chineseNameDict)[type];
    const entry = result.entries[keywordOf("ext_demo_print")];
    assert.ok(entry, "按宿主的查表方向必须能取到积木配置");
    assert.equal(entry.type, "ext_demo_print");
}

// 2. 事件积木：图标占位符不进参数，Number 输入的默认值走 math_number
{
    const result = build([
        {
            type: "ext_demo_countdown",
            message0: "%1倒计时跳动",
            args0: [
                { type: "field_icon", is_head: true },
                { type: "input_value", name: "剩余秒数", check: "Number", value: 3 },
            ],
            nextStatement: true,
        },
    ]);
    assert.deepEqual(Object.keys(result.entries), ["demo_倒计时跳动"]);
    assert.deepEqual(result.entries["demo_倒计时跳动"].args, [
        { type: "input_value", name: "剩余秒数", check: "Number", defaultValue: { type: "math_number", is_shadow: true, fields: { NUM: "3" }, is_output: true } },
    ]);
}

// 3. 事件参数积木（返回值）：进 returnValues，空参数
{
    const result = build([{ type: "ext_demo_countdown__event_param__left", message0: "剩余秒数", args0: [], output: "Number" }]);
    assert.deepEqual(result.returnValues, ["ext_demo_countdown__event_param__left"]);
    assert.deepEqual(result.entries["demo_剩余秒数"].args, []);
}

// 4. 下拉框：对象 / 数组对 / neko 生成器三种写法都收敛成「取值 → 显示文字」
{
    const objectOptions = build([{ type: "a", message0: "颜色 %1", args0: [{ type: "field_dropdown", name: "color", options: { red: "红", blue: "蓝" } }] }]);
    assert.deepEqual(objectOptions.entries["demo_颜色"].args, [{ type: "input_field", name: "color", options: { red: "红", blue: "蓝" } }]);

    const pairOptions = build([{ type: "b", message0: "方向 %1", args0: [{ type: "field_dropdown", name: "dir", options: [["左", "left"], ["右", "right"]] }] }]);
    assert.deepEqual(pairOptions.entries["demo_方向"].args, [{ type: "input_field", name: "dir", options: { left: "左", right: "右" } }]);

    const nekoOptions = build([
        {
            type: "c",
            message0: "模式 %1",
            args0: [
                {
                    type: "field_neko_dropdown",
                    name: "mode",
                    options: { menu_generator_advanced: () => [{ type: "basic", value: "x", text: "X" }] },
                },
            ],
        },
    ]);
    assert.deepEqual(nekoOptions.entries["demo_模式"].args, [{ type: "input_field", name: "mode", options: { x: "X" } }]);
}

// 5. 布尔输入：收敛成 Boolean，且不造默认值（宿主对布尔只会给空 shadow）
{
    const result = build([{ type: "d", message0: "当 %1 时", args0: [{ type: "input_value", name: "cond", check: "Boolean", value: true }] }]);
    assert.deepEqual(result.entries["demo_当时"].args, [{ type: "input_value", name: "cond", check: "Boolean" }]);
}

// 6. 其余参数类型：语句槽 / 颜色 / 文本字段
{
    const result = build([
        {
            type: "e",
            message0: "重复 %1 次做 %2",
            args0: [
                { type: "field_number", name: "times" },
                { type: "input_statement", name: "DO" },
            ],
        },
        { type: "f", message0: "画笔颜色 %1", args0: [{ type: "field_colour", name: "color" }] },
        { type: "g", message0: "输入名字 %1", args0: [{ type: "field_input", name: "name" }] },
    ]);
    assert.deepEqual(result.entries["demo_重复次做"].args, [
        { type: "input_field", name: "times" },
        { type: "input_statement", name: "DO" },
    ]);
    assert.deepEqual(result.entries["demo_画笔颜色"].args, [{ type: "input_field", name: "color" }]);
    assert.deepEqual(result.entries["demo_输入名字"].args, [{ type: "input_field", name: "name" }]);
}

// 7. 关键字：同扩展内重名补序号，特殊字符转义成宿主风格
{
    const result = build([
        { type: "h1", message0: "打印 %1", args0: [] },
        { type: "h2", message0: "打印 %1", args0: [] },
        { type: "h3", message0: "打印(次) %1", args0: [] },
        { type: "h4", message0: "", args0: [] },
    ]);
    assert.deepEqual(Object.keys(result.entries), ["demo_打印", "demo_打印_2", "demo_打印_28_次_29_", "demo_h4"]);
    assert.equal(result.chineseNameDict["demo_打印_2"], "h2");
}

// 8. 与已有条目（宿主内置 / 其它扩展）重名时也补序号
{
    const result = buildExtEntries({ ...ext, _blocks: [{ type: "i", message0: "打印 %1", args0: [] }] }, name => name === "demo_打印");
    assert.deepEqual(Object.keys(result.entries), ["demo_打印_2"]);
}

// 9. %{BKY_xxx} 占位符不参与关键字
{
    const result = build([{ type: "j", message0: "%{BKY_HAT}消息 %1", args0: [] }]);
    assert.deepEqual(Object.keys(result.entries), ["demo_消息"]);
}

// 10. 不认识的参数类型（图标 / 勾选框）直接跳过，不影响其余参数
{
    const result = build([
        {
            type: "k",
            message0: "%1 提示 %2",
            args0: [
                { type: "field_image", src: "x.png" },
                { type: "field_checkbox", name: "on", checked: true },
            ],
        },
    ]);
    assert.deepEqual(result.entries["demo_提示"], { type: "k", args: [] });
}

// 11. 未命名的输入按位置补名并去重，避免宿主回填时互相覆盖；没有静态文字时退回积木 type
{
    const result = build([{ type: "l", message0: "%1 %2", args0: [{ type: "input_value" }, { type: "input_value" }] }]);
    assert.deepEqual(
        result.entries["demo_l"].args.map(spec => spec.name),
        ["VALUE", "VALUE2"],
    );
}

// 12. 关键字以数字开头时补下划线，保证文本能被 JS 语法解析
{
    const result = buildExtEntries({ type: "3d", title: "3D", _blocks: [{ type: "m", message0: "旋转 %1", args0: [] }] });
    assert.deepEqual(Object.keys(result.entries), ["_3d_旋转"]);
}

// 12.1 多段 message（message0 + message1/args1）：静态文字拼起来、参数按顺序摊平
{
    const result = build([
        {
            type: "n",
            message0: "延迟 1 秒后",
            args0: [],
            message1: "%1",
            args1: [{ type: "input_statement", name: "DO" }],
        },
    ]);
    assert.deepEqual(Object.keys(result.entries), ["demo_延迟1秒后"]);
    assert.deepEqual(result.entries["demo_延迟1秒后"].args, [{ type: "input_statement", name: "DO" }]);
}

// 12.2 事件参数槽的占位 check（"undefined"）连不上任何积木，直接不进文本
{
    const result = build([{ type: "o", message0: "%1 收到 %2", args0: [{ type: "field_icon" }, { type: "input_value", name: "剩余", check: "undefined" }] }]);
    assert.deepEqual(result.entries["demo_收到"].args, []);
}

// 12.3 `knTextPrefix` 改文本前缀；显式空串表示不加前缀
{
    const prefixed = buildExtEntries({ type: "demo", knTextPrefix: "演示", _blocks: [{ type: "p", message0: "打印 %1", args0: [] }] });
    assert.deepEqual(Object.keys(prefixed.entries), ["演示_打印"]);

    const noPrefix = buildExtEntries({ type: "demo", knTextPrefix: "", _blocks: [{ type: "p", message0: "打印 %1", args0: [] }] });
    assert.deepEqual(Object.keys(noPrefix.entries), ["打印"]);
}

// 12.4 `knText` 覆盖文本模板：改名、重排占位符、去掉参数
{
    const renamed = build([
        { type: "a", message0: "控制台警告 %1", args0: [{ type: "input_value", name: "msg", check: "String" }], knText: "警告 %1" },
    ]);
    assert.deepEqual(Object.keys(renamed.entries), ["demo_警告"]);
    assert.deepEqual(renamed.entries["demo_警告"].args.map(spec => spec.name), ["msg"]);

    const reordered = build([
        {
            type: "b",
            message0: "打印 %1 共 %2 次",
            args0: [
                { type: "input_value", name: "text", check: "String" },
                { type: "input_value", name: "times", check: "Number" },
            ],
            knText: "打印 %2 次的 %1",
        },
    ]);
    assert.deepEqual(reordered.entries["demo_打印次的"].args.map(spec => spec.name), ["times", "text"], "占位符顺序决定参数顺序");

    const noArgs = build([{ type: "c", message0: "调试开关 %1", args0: [{ type: "input_value", name: "v", check: "String" }], knText: "调试开关" }]);
    assert.deepEqual(noArgs.entries["demo_调试开关"].args, [], "模板里没有占位符就没有参数");

    // 事件同样可用 knText（event.text 是帽子上的显示文字，不能被占用）
    const event = build([{ type: "d", message0: "%1每次跳动", args0: [{ type: "field_icon" }], knText: "每次跳动" }]);
    assert.deepEqual(Object.keys(event.entries), ["demo_每次跳动"]);
}

console.log("文本互转配置生成测试通过：关键字 / 参数 / 下拉表 / 去重 / 转义");

// 13. 补登记：画布 / 注册表里有、但没随安装进表的扩展积木
//     场景一：作品里留着旧版本扩展的积木；场景二：扩展作者手写 Blockly.Blocks[type]
{
    exts.demo = { type: "demo", title: "演示扩展" };
    const emptyConfig = () => ({ blocksOptions: {}, chineseNameDict: {}, returnValues: [], topBlocks: [], extensionDict: {} });

    const Blocks = {
        // 旧版本残留的积木（当前扩展的 _blocks 里已经没有它了）
        ext_demo_legacy: {
            init() {
                this.jsonInit({ type: "ext_demo_legacy", message0: "旧版窗口 %1", args0: [{ type: "input_value", name: "id", check: "String" }] });
            },
        },
        // 手写定义、拿不到 jsonInit 的积木：退化成无参调用，但不再抛未知指令
        ext_demo_opaque: {
            init() {
                this.append_dummy_input();
            },
        },
        // 没有归属扩展的孤儿积木
        ext_ghost_left: {
            init() {
                this.jsonInit({ type: "ext_ghost_left", message0: "孤儿积木", args0: [] });
            },
        },
        // 宿主内置积木不该被碰
        motion_movesteps: { init() {} },
    };
    globalThis.Blockly = { Blocks };
    window.Blockly = globalThis.Blockly;

    const config = emptyConfig();
    config.extensionDict.ext_demo_legacy = "demo"; // 已登记的不再补
    sweepExtBlocks(config);

    assert.deepEqual(Object.keys(config.blocksOptions).sort(), ["demo_opaque", "ext_孤儿积木"].sort());
    assert.deepEqual(config.blocksOptions.demo_opaque.args, []);
    assert.equal(config.chineseNameDict["ext_孤儿积木"], "ext_ghost_left");
    assert.equal(config.extensionDict.ext_demo_legacy, "demo", "已登记的条目不应被覆盖");
    assert.equal(config.extensionDict.motion_movesteps, undefined, "内置积木不应被登记");
}

// 14. 补登记的积木带参数时，参数照常生成（这里复用场景 13 的注册表，换个空配置看全量）
{
    const config = { blocksOptions: {}, chineseNameDict: {}, returnValues: [], topBlocks: [], extensionDict: {} };
    sweepExtBlocks(config);
    assert.deepEqual(config.blocksOptions.demo_旧版窗口.args, [{ type: "input_value", name: "id", check: "String" }]);
}

// 15. 画布上真实出现、但注册表里没有定义的积木：也要能转出文本（无参）
{
    exts.demo = { type: "demo", title: "演示扩展" };
    window.Blockly.Blocks = {};
    window.Blockly.mainWorkspace = { get_all_blocks: () => [{ type: "ext_demo_canvas_only" }, { type: "motion_movesteps" }] };
    const config = { blocksOptions: {}, chineseNameDict: {}, returnValues: [], topBlocks: [], extensionDict: {} };
    sweepExtBlocks(config);
    assert.deepEqual(Object.keys(config.blocksOptions), ["demo_canvas_only"]);
    assert.deepEqual(config.blocksOptions.demo_canvas_only.args, []);
}

// 16. 读取钩子：单例的 parse / generateBlockJsons 被包一层，安装之后才出现的积木也能补齐
{
    const { setWebpackReq } = await import("../src/core/store.js");
    const { registerExtBlockText } = await import("../src/features/kn/block-text.js");

    const makeConfig = () => ({ blocksOptions: {}, chineseNameDict: {}, returnValues: [], topBlocks: [], shadowDict: {}, extensionDict: {} });
    const parserInstance = { configOptions: makeConfig(), parse: block => "parsed:" + block.type };
    const generaterInstance = { configOptions: makeConfig(), generateBlockJsons: () => "generated" };

    // 宿主单例注册表：get 不到时抛 No instance of type，getRegistry 就是靠这个认它
    const table = new Map();
    const registryModule = {
        NX: key => table.has(key),
        i: (key, value) => table.set(key, value),
        s8: key => {
            if (!table.has(key)) throw new Error(`No instance of type ${key}`);
            return table.get(key);
        },
    };
    const hostApi = {
        initBcmTranslatorBlockOptions() {
            table.set("blockGenerater", generaterInstance);
            table.set("blockParser", parserInstance);
        },
        getBcmTranslatorConfigOptions: () => ({ blocksOptions: {} }),
    };
    setWebpackReq({ c: { "1": { exports: registryModule }, "2": { exports: hostApi } }, m: {} });

    window.Blockly = { Blocks: {}, mainWorkspace: null };
    exts.demo = {
        type: "demo",
        title: "演示扩展",
        _blocks: [{ type: "ext_demo_print", message0: "打印 %1", args0: [{ type: "input_value", name: "text", check: "String" }] }],
    };
    registerExtBlockText(exts.demo);

    assert.equal(parserInstance.configOptions.chineseNameDict["demo_打印"], "ext_demo_print", "安装期先注入一份");
    assert.equal(generaterInstance.configOptions.chineseNameDict["demo_打印"], "ext_demo_print", "两个单例都要注入");

    const parse = parserInstance.parse;
    assert.notEqual(parse, undefined);
    // 安装之后才注册的积木（作品加载晚于扩展安装的情形）
    window.Blockly.Blocks.ext_demo_late = {
        init() {
            this.jsonInit({ type: "ext_demo_late", message0: "迟到 %1", args0: [] });
        },
    };
    assert.equal(parse({ type: "ext_demo_print" }), "parsed:ext_demo_print", "钩子应原样返回宿主结果");
    assert.equal(parserInstance.configOptions.chineseNameDict["demo_迟到"], "ext_demo_late", "读配置时应补登记");
    assert.equal(generaterInstance.configOptions.chineseNameDict["demo_迟到"], "ext_demo_late", "另一份配置同步补");

    // 再读一次不应重复包装（否则每转一次文本就多套一层）
    const onceWrapped = parserInstance.parse;
    parse({ type: "ext_demo_print" });
    assert.equal(parserInstance.parse, onceWrapped, "钩子只包一次");
}

console.log("文本互转补登记测试通过：旧版积木 / 手写定义 / 孤儿积木 / 画布残留 / 读取钩子");
