import assert from "node:assert/strict";

// 回归测试：扩展积木 input_statement 编译注入。
// 用最小的宿主编译器模型验证：登记表、params 回调生成、空槽 no-op、可重复调用、
// 以及只注入扩展积木（不影响普通 domain block / 嵌套编译）。

globalThis.document = { querySelector: () => null, createElement: () => ({ style: {}, dataset: {} }) };
globalThis.location = { host: "kn.codemao.cn", hostname: "kn.codemao.cn", pathname: "/editor" };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis;

const {
    collectStatementInputNames,
    registerExtensionStatements,
    unregisterExtensionStatements,
    getStatementInputNames,
    resetExtensionStatements,
    installCompilerInjection,
    installDebugRunnerInjection,
} = await import("../src/features/compiler.js");

// 1. 按 args0/args1... 顺序收集 input_statement（忽略其他类型/字段）
{
    const names = collectStatementInputNames({
        message0: "重复 %1 %2",
        args0: [],
        message1: "%1 %2 %3",
        args1: [
            { type: "field_number", name: "times" },
            { type: "input_statement", name: "DO" },
            { type: "input_statement", name: "BODY" },
            { type: "input_statement" },
        ],
    });
    assert.deepEqual(names, ["DO", "BODY", "DO"]);
}

// 2. 登记 / 覆盖 / 卸载
{
    resetExtensionStatements();
    const ext = {
        type: "DEMO",
        _blocks: [
            { type: "ext_DEMO_a", args0: [{ type: "input_statement", name: "DO" }] },
            { type: "ext_DEMO_plain", args0: [{ type: "input_value", name: "x" }] },
        ],
    };
    registerExtensionStatements(ext);
    assert.deepEqual(getStatementInputNames("ext_DEMO_a"), ["DO"]);
    assert.equal(getStatementInputNames("ext_DEMO_plain"), undefined);

    // 覆盖安装：旧方法的语句槽登记应清掉，新方法重新登记
    registerExtensionStatements({
        type: "DEMO",
        _blocks: [{ type: "ext_DEMO_b", args0: [], args1: [{ type: "input_statement", name: "FIRST" }, { type: "input_statement", name: "SECOND" }] }],
    });
    assert.equal(getStatementInputNames("ext_DEMO_a"), undefined);
    assert.deepEqual(getStatementInputNames("ext_DEMO_b"), ["FIRST", "SECOND"]);

    unregisterExtensionStatements("DEMO");
    assert.equal(getStatementInputNames("ext_DEMO_b"), undefined);
}

/** 构造一个最小 OptiCompiler：只实现注入用到的接口，生成可执行的 JS 片段 */
function makeFakeCompiler(calls = []) {
    const compiler = {
        state: {
            currentGroup: 0,
            nextGroup: 0,
            push_yield_level() {
                const group = ++this.nextGroup;
                this.currentGroup = group;
                return ["switch (X.DB[", group, "]) {case 0:"];
            },
            create_yield_reset_point() {
                return ["X.EE(", this.currentGroup, ");"];
            },
            pop_yield_level() {
                this.currentGroup = 0;
                return "}";
            },
        },
        nextDyn: 0,
        opt_params(id) {
            return ["X.DA[", String(id), "]"];
        },
        compile_params(name, params) {
            const id = ++this.nextDyn;
            return {
                dynamic_data_id: id,
                statements: [["X.DA[", String(id), "] = {};"]],
            };
        },
        compile_domain_functions(ast) {
            const params = this.compile_params("__domain_block_" + ast.type + "_" + ast.id + "__", ast.params);
            return { pre: [params.statements], expr: [] };
        },
        compile_statement(ast) {
            calls.push(ast.id);
            return { statements: [["log.push(", JSON.stringify(ast.id), ");"]] };
        },
    };
    return compiler;
}

// 3. 给扩展积木的 params 挂上各语句槽回调；空槽给 no-op；普通块不碰
{
    resetExtensionStatements();
    registerExtensionStatements({
        type: "DEMO",
        _blocks: [
            {
                type: "ext_DEMO_loop",
                message0: "重复 %1 次",
                args0: [
                    { type: "input_value", name: "times" },
                    { type: "input_statement", name: "DO" },
                    { type: "input_statement", name: "AFTER" },
                ],
            },
        ],
    });

    const log = [];
    const calls = [];
    const compiler = makeFakeCompiler(calls);
    const runMgr = { interpreter_factory: { program_cache: { opti_compiler: compiler } } };
    assert.equal(installCompilerInjection(runMgr), true);
    assert.equal(installCompilerInjection(runMgr), true, "重复调用应幂等");

    const ast = {
        id: "b1",
        type: "ext_DEMO_loop",
        params: { times: 2 },
        child_block: [{ id: "c1", type: "ext_DEMO_plain", params: {} }],
    };
    const res = compiler.compile_domain_functions(ast);
    const code = res.pre.flat(Infinity).join("");

    // 生成的两个槽都在 params 上；已连接的 DO 带子语句编译结果，空槽 AFTER 是 no-op
    assert.match(code, /X\.DA\[1\]\["DO"\] = function \(\) \{/);
    assert.match(code, /X\.DA\[1\]\["AFTER"\] = function \(\) \{\};/);
    assert.match(code, /log\.push\("c1"\);/);
    assert.deepEqual(calls, ["c1"], "只编译一次子语句链");

    const X = {
        DA: [],
        DB: [0, 0, 0],
        EE(group) {
            this.DB[group] = 0;
        },
    };
    new Function("X", "log", code)(X, log);
    assert.equal(typeof X.DA[1].DO, "function");
    assert.equal(typeof X.DA[1].AFTER, "function");
    X.DA[1].DO();
    X.DA[1].DO();
    X.DA[1].AFTER();
    assert.deepEqual(log, ["c1", "c1"], "同一回调可重复调用（结束时 reset PC）");
    assert.equal(X.DB[1], 0, "回调跑完后 program_counter 归零");
}

// 4. 未登记的普通 domain block 不注入任何东西
{
    resetExtensionStatements();
    registerExtensionStatements({ type: "DEMO", _blocks: [] });
    const compiler = makeFakeCompiler();
    installCompilerInjection({ interpreter_factory: { program_cache: { opti_compiler: compiler } } });
    const ast = {
        id: "plain1",
        type: "controls_repeat_ext",
        params: {},
        child_block: [{ id: "inner", type: "math_number" }],
    };
    const code = compiler.compile_domain_functions(ast).pre.flat(Infinity).join("");
    assert.ok(!code.includes("function"), "普通块不应生成回调函数");
}

// 5. 用户调试模式：interpreter_factory 是 DebugRunnerFactory（无 program_cache），
//    回退到 run_mgr.orf 找编译器
{
    resetExtensionStatements();
    registerExtensionStatements({
        type: "DEMO",
        _blocks: [{ type: "ext_DEMO_only", args0: [{ type: "input_statement", name: "DO" }] }],
    });
    const compiler = makeFakeCompiler();
    const runMgr = {
        interpreter_factory: {},
        orf: { program_cache: { opti_compiler: compiler } },
    };
    assert.equal(installCompilerInjection(runMgr), true);
    const ast = { id: "x1", type: "ext_DEMO_only", params: {}, child_block: [] };
    const code = compiler.compile_domain_functions(ast).pre.flat(Infinity).join("");
    assert.match(code, /X\.DA\[1\]\["DO"\] = function \(\) \{\};/);
}

console.log("编译器注入回归测试通过：语句槽登记 / params 回调 / 空槽 / 可重复调用 / orf 回退 / 异步防挂起 / 调试解释器");
// 6. runtime_manager 可用时，生成的语句槽回调带 running_interpreter_was_blocked 防误挂起保护
{
    resetExtensionStatements();
    registerExtensionStatements({
        type: "DEMO",
        _blocks: [{ type: "ext_DEMO_async", args0: [{ type: "input_statement", name: "DO" }] }],
    });
    const compiler = makeFakeCompiler();
    compiler.keyword = { runtime_manager: "X.AG", dynamic_data: "X.DA", static_data: "X.BC",
        increment_program_counter: "X.ED", reset_program_counter: "X.EE", program_counter: "X.DB",
        before_expression: "X.EB", after_potential_blocker: "X.EC", after_iteration: "X.EF",
        finished: "X.EG", call_domain_function: "X.AB", default_target_entity_id: "X.BA" };
    installCompilerInjection({ interpreter_factory: { program_cache: { opti_compiler: compiler } } });
    const ast = {
        id: "a1",
        type: "ext_DEMO_async",
        params: {},
        child_block: [{ id: "a_child", type: "ext_DEMO_plain", params: {} }],
    };
    const code = compiler.compile_domain_functions(ast).pre.flat(Infinity).join("");
    assert.match(code, /_rm\.running_interpreter_was_blocked = false/);
    assert.match(code, /finally \{if \(_wasBlocked\) _rm\.running_interpreter_was_blocked = true;\}/);
}

// 7. 点击积木调试路径：drf.create 产出的 DebugRunner 的 domain_functions 会拿到语句槽回调，
//    回调能同步执行子语句链；空槽仍是 no-op。
{
    resetExtensionStatements();
    registerExtensionStatements({
        type: "DEMO",
        _blocks: [
            {
                type: "ext_DEMO_repeat",
                args0: [
                    { type: "input_statement", name: "DO" },
                    { type: "input_statement", name: "AFTER" },
                ],
            },
            { type: "ext_DEMO_log", args0: [{ type: "input_value", name: "text" }] },
        ],
    });

    const executed = [];
    const seen = [];
    const rawDomainFunctions = {
        ext_DEMO_repeat(params) {
            seen.push(typeof params.DO, typeof params.AFTER);
            assert.equal(typeof params.DO, "function");
            assert.equal(typeof params.AFTER, "function");
            assert.equal(params.DO(), true, "子语句链应同步执行完成");
            params.AFTER();
            seen.push("done");
        },
        ext_DEMO_log() {},
    };

    const runner = {
        domain_functions: rawDomainFunctions,
        current_block: null,
        current_frame: { dynamic_data: {}, current_block: null, target_entity_id: "entity" },
        program_state: {
            proc_stack: [],
            proc_stack_changed: false,
            has_expression_return_value: false,
            expression_return_value: undefined,
            proc_has_return_value: false,
            proc_return_value: undefined,
        },
        run_mgr: { running_interpreter_was_blocked: false },
        n_procedure_calls: 0,
        n_warp_iterations: 0,
        must_yield: () => false,
        reset_subtree_state: () => {},
        get_stack_frame() {
            return this.current_frame;
        },
        next_block() {
            const block = this.current_block;
            return block.next_block ?? block.parent_block;
        },
        step_eval_dispatch() {
            const block = this.current_block;
            if (block.type === "ext_DEMO_log") executed.push(block.params.text);
            return { kind: 1, has_value: false, value: undefined, never_needs_to_yield: true };
        },
    };

    const drf = {
        create() {
            runner.current_block = rootBlock;
            runner.current_frame.current_block = rootBlock;
            return runner;
        },
    };
    const runMgr = { drf };
    assert.equal(installDebugRunnerInjection(runMgr), true);
    assert.equal(installDebugRunnerInjection(runMgr), true, "调试解释器注入应幂等");

    const logs = [
        { id: "d1", type: "ext_DEMO_log", params: { text: "first" } },
        { id: "d2", type: "ext_DEMO_log", params: { text: "second" } },
    ];
    logs[0].next_block = logs[1];
    const rootBlock = {
        id: "r1",
        type: "ext_DEMO_repeat",
        params: {},
        child_block: [logs[0]],
    };
    logs[0].parent_block = rootBlock;
    logs[1].parent_block = rootBlock;

    const instance = runMgr.drf.create({}, {}, {}, "cache", rootBlock, "group", {}, {});
    instance.domain_functions.ext_DEMO_repeat({});
    assert.deepEqual(executed, ["first", "second"], "DO() 应把语句槽整条链跑完，重复调用每次从头执行");
    assert.deepEqual(seen, ["function", "function", "done"]);
    assert.equal(runner.current_block, rootBlock, "回调结束后恢复外层当前积木");
    assert.equal(runner.program_state.proc_stack.length, 0);
}
