import assert from "node:assert/strict";

// 回归测试：TurboWarp 扩展翻译层（纯翻译逻辑，不碰宿主 Blockly）。
// 覆盖：源码识别、方法/报告积木、参数与默认值、菜单（静态/方法动态）、翻译、
// Cast、事件与帽子（startHats 触发）、异步返回值、与 save 序列化兼容。

globalThis.document = {
    querySelector: () => null,
    createElement: () => ({ style: {}, dataset: {}, textContent: "", innerHTML: "" }),
};
globalThis.location = { host: "kn.codemao.cn", hostname: "kn.codemao.cn", pathname: "/editor" };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis;

const { isTurboWarpSource, translateTurboWarp } = await import("../src/features/turbowarp.js");
const { setHeart, isTurboWarpExt } = await import("../src/core/store.js");

const actions = [];
setHeart({
    runtime_manager: { send_action: action => actions.push(action) },
    runtime_data: { run_status: 1 },
});

// 1. 源码识别：CUE 与 TurboWarp 不混淆
assert.equal(isTurboWarpSource('exports.extension = { type: "X" };'), false);
assert.equal(
    isTurboWarpSource('exports.extension = { type: "X", methods: [{ function: () => 1 }] };'),
    false,
);
assert.equal(isTurboWarpSource("class A {} Scratch.extensions.register(new A());"), true);
assert.equal(isTurboWarpSource("const x = 1;"), false);

// 2. hello-world：方法积木、颜色、标题、图标、报告输出、工具箱
{
    const ext = await translateTurboWarp(`
        class HelloWorld {
            getInfo() {
                return {
                    id: 'helloworld',
                    name: 'It works!',
                    color1: '#FFAB19',
                    blocks: [
                        { opcode: 'hello', blockType: Scratch.BlockType.REPORTER, text: 'Hello!' }
                    ]
                };
            }
            hello() { return 'World!'; }
        }
        Scratch.extensions.register(new HelloWorld());
    `);
    assert.equal(ext.type, "TW_helloworld");
    assert.equal(ext._turbowarp, true);
    assert.equal(isTurboWarpExt(ext.type), true);
    assert.equal(isTurboWarpExt("NORMAL_CUE"), false);
    assert.equal(ext.title, "It works!");
    assert.equal(ext.color, "#FFAB19");
    assert.equal(ext.icon, "https://creation.codemao.cn/coconut/web/1.22.0-0/static/media/tab.906ad81b.svg");
    assert.equal(ext.methods.length, 1);
    assert.equal(ext.events.length, 0);
    assert.equal(ext.methods[0].type, "hello");
    assert.equal(ext.methods[0].message0, "Hello!");
    assert.deepEqual(ext.methods[0].args0, []);
    assert.ok(Array.isArray(ext.methods[0].output));
    assert.equal(ext.methods[0].function({}, { console }), "World!");
    assert.deepEqual(ext.toolbox, [{ type: "method", block: "hello" }]);
    // 安装后会写进作品存档，不能有循环引用
    assert.doesNotThrow(() => JSON.stringify(ext));
}

// 3. 参数、静态菜单、Scratch.Cast，以及 CUE 参数默认值回落
{
    const ext = await translateTurboWarp(`
        class Strings2 {
            getInfo() {
                return {
                    id: 'strings2example',
                    name: 'Encoding',
                    color1: '#9966ff',
                    blocks: [{
                        opcode: 'convert',
                        blockType: Scratch.BlockType.REPORTER,
                        text: 'convert [TEXT] to [FORMAT]',
                        arguments: {
                            TEXT: { type: Scratch.ArgumentType.STRING, defaultValue: 'Apple' },
                            FORMAT: { type: Scratch.ArgumentType.STRING, menu: 'FORMAT_MENU' }
                        }
                    }],
                    menus: {
                        FORMAT_MENU: {
                            acceptReporters: true,
                            items: [
                                { text: 'UPPERCASE', value: 'up' },
                                { text: 'lowercase', value: 'low' }
                            ]
                        }
                    }
                };
            }
            convert(args) {
                return args.FORMAT === 'up'
                    ? Scratch.Cast.toString(args.TEXT).toUpperCase()
                    : Scratch.Cast.toString(args.TEXT).toLowerCase();
            }
        }
        Scratch.extensions.register(new Strings2());
    `);
    const m = ext.methods[0];
    assert.equal(m.message0, "convert %1 to %2");
    assert.equal(m.args0.length, 2);
    assert.deepEqual(m.args0[0], {
        type: "input_value",
        name: "TEXT",
        value: "Apple",
        check: "String",
    });
    assert.deepEqual(m.args0[1], {
        type: "field_dropdown",
        name: "FORMAT",
        value: "up",
        options: [
            ["UPPERCASE", "up"],
            ["lowercase", "low"],
        ],
    });
    assert.equal(m.function({ TEXT: "aBc", FORMAT: "up" }, {}), "ABC");
    assert.equal(m.function({ TEXT: "aBc", FORMAT: "low" }, {}), "abc");
    // 输入缺失时回落参数默认值
    assert.equal(m.function({}, {}), "APPLE");
}

// 4. 动态菜单（items 为方法名 / 函数）、布尔参数、数字参数
{
    const ext = await translateTurboWarp(`
        class Dynamic {
            getInfo() {
                return {
                    id: 'dynamicExample',
                    name: 'Dynamic',
                    blocks: [
                        {
                            opcode: 'pick',
                            blockType: Scratch.BlockType.REPORTER,
                            text: 'pick [MODE] count [N] ok [B]',
                            arguments: {
                                MODE: { type: Scratch.ArgumentType.STRING, menu: 'modes' },
                                N: { type: Scratch.ArgumentType.NUMBER, defaultValue: 3 },
                                B: { type: Scratch.ArgumentType.BOOLEAN }
                            }
                        }
                    ],
                    menus: {
                        modes: { acceptReporters: true, items: 'getModes' }
                    }
                };
            }
            getModes() {
                return ['one', { text: 'Two', value: 2 }];
            }
            pick(args) {
                return [args.MODE, args.N, args.B].join('|');
            }
        }
        Scratch.extensions.register(new Dynamic());
    `);
    const m = ext.methods[0];
    assert.equal(m.message0, "pick %1 count %2 ok %3");
    assert.deepEqual(m.args0[0], {
        type: "field_dropdown",
        name: "MODE",
        value: "one",
        options: [
            ["one", "one"],
            ["Two", "2"],
        ],
    });
    assert.equal(m.args0[1].check, "Number");
    assert.equal(m.args0[1].value, 3);
    assert.equal(m.args0[2].check, "Boolean");
    assert.equal(m.function({ MODE: "2", N: 5, B: true }, {}), "2|5|true");
}

// 5. Scratch.translate：setup 字典（含下划线前缀键）、对象参数、占位符
{
    const ext = await translateTurboWarp(`
        Scratch.translate.setup({
            'zh-cn': {
                '_Hello': '你好',
                '_add [A] and [B]': '把 [A] 和 [B] 相加'
            }
        });
        class Tr {
            getInfo() {
                return {
                    id: 'trExample',
                    name: Scratch.translate('Hello'),
                    blocks: [{
                        opcode: 'add',
                        blockType: Scratch.BlockType.REPORTER,
                        text: Scratch.translate({ default: 'add [A] and [B]', description: 'x' }),
                        arguments: {
                            A: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1 },
                            B: { type: Scratch.ArgumentType.NUMBER, defaultValue: 2 }
                        }
                    }]
                };
            }
            add(args) { return Scratch.Cast.toNumber(args.A) + Scratch.Cast.toNumber(args.B); }
        }
        Scratch.extensions.register(new Tr());
    `);
    assert.equal(ext.title, "你好");
    assert.equal(ext.methods[0].message0, "把 %1 和 %2 相加");
    assert.equal(ext.methods[0].function({ A: "4", B: "5" }, {}), 9);
}

// 6. 事件/HAT：EVENT 与 HAT 不生成方法，startHats 触发对应 CUE 事件
{
    const ext = await translateTurboWarp(`
        class Evt {
            getInfo() {
                return {
                    id: 'evt',
                    name: 'Event Demo',
                    blocks: [
                        {
                            opcode: 'fire',
                            blockType: Scratch.BlockType.COMMAND,
                            text: 'fire'
                        },
                        {
                            opcode: 'whenFired',
                            blockType: Scratch.BlockType.EVENT,
                            text: 'when fired with [X]',
                            isEdgeActivated: false,
                            arguments: {
                                X: { type: Scratch.ArgumentType.STRING, defaultValue: 'd' }
                            }
                        },
                        {
                            opcode: 'whenTick',
                            blockType: Scratch.BlockType.HAT,
                            text: 'when tick [N]',
                            arguments: {
                                N: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1 }
                            }
                        }
                    ]
                };
            }
            fire() {
                Scratch.vm.runtime.startHats('evt_whenFired', { X: 'ok' });
                Scratch.vm.runtime.startHats('evt_whenTick', { N: 3 });
            }
            whenTick(args) {
                return args.N > 2;
            }
        }
        Scratch.extensions.register(new Evt());
    `);
    assert.deepEqual(
        ext.methods.map(m => m.type),
        ["fire"],
    );
    assert.deepEqual(
        ext.events.map(e => e.type),
        ["whenFired", "whenTick"],
    );
    assert.equal(ext.events[0].text, "when fired with");
    assert.deepEqual(ext.events[0].params, [{ type: "X", text: "X", check: "String" }]);
    assert.equal(ext.events[0].color, "#4C97FF");
    assert.deepEqual(ext.toolbox, [
        { type: "method", block: "fire" },
        { type: "event", block: "whenFired" },
        { type: "event", block: "whenTick" },
    ]);
    actions.length = 0;
    ext.methods[0].function({}, {});
    assert.equal(actions.length, 2);
    assert.equal(actions[0].id, "ext_TW_evt_whenFired");
    assert.deepEqual(actions[0].parameters, { X: "ok" });
    assert.equal(actions[1].id, "ext_TW_evt_whenTick");
    assert.deepEqual(actions[1].parameters, { N: 3 });
}

// 7. 异步报告积木：返回 Promise；分隔符、hideFromPalette、label
{
    const ext = await translateTurboWarp(`
        class AsyncDemo {
            getInfo() {
                return {
                    id: 'asyncdemo',
                    name: 'Async',
                    blocks: [
                        { opcode: 'block_1', blockType: Scratch.BlockType.COMMAND, text: 'first' },
                        '---',
                        { blockType: Scratch.BlockType.LABEL, text: '分组' },
                        {
                            opcode: 'wait',
                            blockType: Scratch.BlockType.REPORTER,
                            text: 'wait',
                            hideFromPalette: true
                        }
                    ]
                };
            }
            wait() { return Promise.resolve('done'); }
        }
        Scratch.extensions.register(new AsyncDemo());
    `);
    assert.equal(ext.methods.length, 2);
    assert.equal(ext.toolbox[0].type, "method");
    assert.equal(ext.toolbox[1].type, "label");
    assert.equal(ext.toolbox[2].type, "label");
    assert.equal(ext.toolbox[2].text, "分组");
    // hideFromPalette 的积木仍注册方法，但不进工具箱
    assert.deepEqual(
        ext.toolbox.filter(item => item.type === "method").map(item => item.block),
        ["block_1"],
    );
    assert.equal(await ext.methods[1].function({}, {}), "done");
}

// 7.1 branchCount 语句槽 + util.startBranch
{
    const ext = await translateTurboWarp(`
        class BranchDemo {
            getInfo() {
                return {
                    id: 'branchdemo',
                    name: 'Branch',
                    blocks: [{
                        opcode: 'echo',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'echo [X] then',
                        branchCount: 1,
                        arguments: {
                            X: { type: Scratch.ArgumentType.STRING, defaultValue: 'hi' }
                        }
                    }]
                };
            }
            echo(args, util) {
                this.last = args.X;
                util.startBranch(1, false);
            }
        }
        Scratch.extensions.register(new BranchDemo());
    `);
    const m = ext.methods[0];
    assert.equal(m.message0, "echo %1 then %2");
    assert.deepEqual(m.args0[1], { type: "input_statement", name: "SUBSTACK" });
    const order = [];
    m.function({ X: "ok", SUBSTACK: () => order.push("branch") }, {});
    assert.deepEqual(order, ["branch"]);
}

// 8. 错误路径：未注册 / getInfo 无效 / 语法错误
await assert.rejects(() => translateTurboWarp("class A {}"), /register/);
await assert.rejects(
    () => translateTurboWarp("Scratch.extensions.register({ getInfo: () => 1 });"),
    /getInfo/,
);
await assert.rejects(() => translateTurboWarp("Scratch.extensions.register(;"), /执行失败/);

console.log("test:turbowarp 全部通过");
