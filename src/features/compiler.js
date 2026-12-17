// 扩展积木编译器注入：让扩展方法的 `input_statement` 语句槽在运行时以函数形式
// 放进积木 `params`（`params[语句槽 name]()`），扩展作者可以自行决定调用时机与次数。
//
// 宿主（Kitten N / Nemo 的 OptiCompiler）把语句槽的子积木放在 AST 的 `child_block`，
// 但 `compile_domain_functions` 只编译 `ast.params`，既不会编译 `child_block`，
// 也不会把它们传给 domain function。这里包一层 `compile_domain_functions` /
// `compile_params`：在语句参数对象初始化后，把每个语句槽编译成一个独立 yield group 的
// 函数并挂到 `params` 上。函数跑完会 reset 自己的 program_counter，因此可以被反复调用
// （例如扩展自己实现循环）。

import { log, error } from "../core/utils.js";

/** @type {Map<string, { owner: string, names: string[] }>} 积木 type -> 语句槽名称 */
const statementInputs = new Map();

/**
 * 从积木定义里按 args0/args1... 的顺序收集 input_statement 的 name。
 * @param {Record<string, any>} block 扩展方法积木定义
 * @returns {string[]} 语句槽名称（保持声明顺序）
 */
export function collectStatementInputNames(block) {
    const names = [];
    if (!block) return names;
    for (let i = 0; block[`args${i}`]; i++) {
        const args = block[`args${i}`];
        if (!Array.isArray(args)) continue;
        for (const arg of args) {
            if (arg && arg.type === "input_statement") names.push(arg.name || "DO");
        }
    }
    return names;
}

/**
 * 登记一个扩展的积木语句槽定义；重复安装同一扩展时先清掉旧条目。
 * @param {{ type: string, _blocks?: Record<string, any>[] }} ext 扩展对象
 */
export function registerExtensionStatements(ext) {
    if (!ext || !Array.isArray(ext._blocks)) return;
    unregisterExtensionStatements(ext.type);
    for (const block of ext._blocks) {
        const names = collectStatementInputNames(block);
        if (names.length) statementInputs.set(block.type, { owner: ext.type, names });
    }
}

/**
 * 撤掉某个扩展登记的所有语句槽定义。
 * @param {string} extType 扩展 type
 */
export function unregisterExtensionStatements(extType) {
    for (const [blockType, meta] of statementInputs) {
        if (meta.owner === extType) statementInputs.delete(blockType);
    }
}

/**
 * 查询积木声明的语句槽名称。
 * @param {string} blockType 积木类型（ext_<扩展>_<方法>）
 * @returns {string[]|undefined}
 */
export function getStatementInputNames(blockType) {
    return statementInputs.get(blockType)?.names;
}

/** 测试/热更新用：清空登记表 */
export function resetExtensionStatements() {
    statementInputs.clear();
}

/**
 * 从 run_mgr 上找到 OptiCompiler 单例。
 * 默认 interpreter_factory 是 OptiRunnerFactory（带 program_cache.opti_compiler）；
 * 用户调试模式打开时 interpreter_factory 会换成 DebugRunnerFactory（没有 program_cache），
 * 所以同时检查 run_mgr.orf。
 * @param {any} runMgr 宿主 RuntimeManager
 * @returns {any|null}
 */
function findOptiCompiler(runMgr) {
    if (!runMgr) return null;
    const factories = [];
    try {
        if (runMgr.interpreter_factory) factories.push(runMgr.interpreter_factory);
    } catch {}
    try {
        if (runMgr.orf) factories.push(runMgr.orf);
    } catch {}
    try {
        if (runMgr.drf) factories.push(runMgr.drf);
    } catch {}
    for (const factory of factories) {
        const compiler = factory?.program_cache?.opti_compiler || factory?.opti_compiler;
        if (compiler) return compiler;
    }
    return null;
}

/**
 * 该积木的语句槽名称列表。优先用扩展安装时登记的声明；
 * 未登记但类型以 ext_ 开头且有子语句时，退回默认的 DO 槽。
 * @param {any} ast 积木 AST
 * @returns {string[]|null}
 */
function statementNamesForAst(ast) {
    if (!ast || typeof ast.type !== "string") return null;
    const declared = getStatementInputNames(ast.type);
    if (declared && declared.length) return declared;
    if (ast.type.startsWith("ext_") && Array.isArray(ast.child_block) && ast.child_block.some(Boolean)) {
        return ["DO"];
    }
    return null;
}

/**
 * 把编译好的语句槽回调挂到 params 对象上。
 * 注意调用时 `this` 必须是 OptiCompiler 实例（会用到 state / compile_statement / opt_params）。
 * @param {{ dynamic_data_id: any, statements: any[] }} paramsResult compile_params 的返回值
 * @param {any} ast 当前扩展积木 AST
 * @param {string[]} names 语句槽名称，按声明顺序与 ast.child_block 对齐
 */
function injectStatementCallbacks(paramsResult, ast, names) {
    const paramsExpr = this.opt_params(paramsResult.dynamic_data_id);
    const children = Array.isArray(ast.child_block) ? ast.child_block : [];
    const extra = [];

    names.forEach((name, index) => {
        const key = JSON.stringify(String(name));
        const child = children[index];

        if (!child) {
            // 槽里没有接积木：仍然给个空函数，扩展可以直接调用而不用判空
            extra.push([paramsExpr, "[", key, "] = function () {};"]);
            return;
        }

        // 每个语句槽用独立的 yield group：既能被重复调用（结束时 reset PC），
        // 也不会和宿主外层语句的 yield/case 编号冲突。
        const open = this.state.push_yield_level(child);
        const body = this.compile_statement(child);
        const reset = this.state.create_yield_reset_point();
        const close = this.state.pop_yield_level(child);

        extra.push([
            paramsExpr,
            "[",
            key,
            "] = function () {",
            open,
            body ? body.statements : "",
            reset,
            close,
            "};",
        ]);
    });

    if (extra.length) {
        if (!Array.isArray(paramsResult.statements)) paramsResult.statements = [];
        paramsResult.statements.push(extra);
    }
}

/**
 * 给编译器实例打补丁（幂等）。返回是否已安装/无需再等。
 * @param {any} runMgr 宿主 RuntimeManager
 * @returns {boolean} 找到编译器并处理完成返回 true；还没就绪返回 false
 */
export function installCompilerInjection(runMgr) {
    const compiler = findOptiCompiler(runMgr);
    if (!compiler) return false;
    if (compiler.__cueExtStatementCompilerInjected) return true;

    if (
        typeof compiler.compile_domain_functions !== "function" ||
        typeof compiler.compile_params !== "function"
    ) {
        error("扩展语句槽注入失败：宿主编译器接口不匹配（缺少 compile_domain_functions / compile_params）");
        compiler.__cueExtStatementCompilerInjected = true;
        return true;
    }

    // 兼容旧版调试注入生成过的全局调用（`__cue_func.ext_DEBUG_func(cb)`）
    if (typeof window !== "undefined" && !window.__cue_func) {
        window.__cue_func = {
            ext_DEBUG_func: codeBlock => setTimeout(codeBlock, 10),
        };
    }

    const origCompileDomainFunctions = compiler.compile_domain_functions;
    const origCompileParams = compiler.compile_params;
    const domainStack = [];

    compiler.compile_domain_functions = function (ast) {
        domainStack.push({ ast, injected: false });
        try {
            return origCompileDomainFunctions.call(this, ast);
        } finally {
            domainStack.pop();
        }
    };

    compiler.compile_params = function (name, params) {
        const result = origCompileParams.call(this, name, params);
        const frame = domainStack[domainStack.length - 1];
        if (!frame || frame.injected || !frame.ast) return result;

        // 只认当前这个 domain block 自己那次 compile_params；
        // 其参数表达式内部嵌套的其他块有各自的 domain 栈帧。
        const expectedName =
            "__domain_block_" + frame.ast.type + "_" + frame.ast.id + "__";
        if (name !== expectedName) return result;

        const names = statementNamesForAst(frame.ast);
        if (!names || !names.length) return result;

        frame.injected = true;
        injectStatementCallbacks.call(this, result, frame.ast, names);
        return result;
    };

    compiler.__cueExtStatementCompilerInjected = true;
    log("扩展语句槽编译器注入完成");
    return true;
}
