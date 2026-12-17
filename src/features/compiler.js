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

    // KN 的 get_step_args 带 runtime_manager（X.AG）；Nemo 老版本没有该字段。
    // 扩展函数返回 Promise 时，宿主会在 await 期间置 running_interpreter_was_blocked，
    // 用户在 await 后调用 DO() 时如果仍看到该标记，子语句里每个 domain block 后的
    // after_potential_blocker 都会误判为需要挂起而提前 return。执行回调期间先清掉
    // 进入前的旧标记，子语句自己触发 wait/异步时重新置位，finally 再还原。
    const runtimeManagerExpr = this.keyword && this.keyword.runtime_manager;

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
        const inner = [open, body ? body.statements : "", reset, close];

        if (runtimeManagerExpr) {
            extra.push([
                paramsExpr,
                "[",
                key,
                "] = function () {",
                "var _rm = ",
                runtimeManagerExpr,
                ";",
                "var _wasBlocked = _rm && _rm.running_interpreter_was_blocked;",
                "if (_wasBlocked) _rm.running_interpreter_was_blocked = false;",
                "try {",
                inner,
                "} finally {",
                "if (_wasBlocked) _rm.running_interpreter_was_blocked = true;",
                "}",
                "};",
            ]);
        } else {
            extra.push([paramsExpr, "[", key, "] = function () {", inner, "};"]);
        }
    });

    if (extra.length) {
        if (!Array.isArray(paramsResult.statements)) paramsResult.statements = [];
        paramsResult.statements.push(extra);
    }
}

// ==================== 调试解释器（点击积木直接调试） ====================
//
// KN 直接点击积木调试时 `user_debug_mode=true`，RuntimeManager 会改用
// `run_mgr.drf`（DebugRunnerFactory）创建 AST 解释器 DebugRunner，不走 OptiCompiler。
// 这条路径的 domain block 同样只遍历 ast.params，不处理 input_statement 的
// child_block。这里给 DebugRunner 的 domain_functions 包一层，在调用扩展函数前
// 把语句槽回调塞进 args，并用嵌套驱动 step_eval_dispatch 同步执行子语句链。

/**
 * 在 DebugRunner 里同步执行一个语句槽的子积木链。
 * @param {any} runner DebugRunner 实例
 * @param {any} parentBlock 拥有该语句槽的扩展积木 AST
 * @param {any} childBlock 语句槽第一块积木 AST
 * @param {any} baseFrame 调用时解释器的当前帧（异步回调时可能已切换帧）
 * @returns {boolean} 子语句链是否完整跑完（遇挂起/异常返回 false）
 */
function runDebugChild(runner, parentBlock, childBlock, baseFrame) {
    if (!runner || !childBlock || typeof runner.step_eval_dispatch !== "function") return false;
    const frame = baseFrame || runner.current_frame;
    const state = runner.program_state;
    if (!frame || !state || !frame.dynamic_data) return false;

    const savedFrame = runner.current_frame;
    const savedBlock = runner.current_block;
    const savedFrameBlock = frame.current_block;
    const savedState = {
        procStackChanged: state.proc_stack_changed,
        hasExpression: state.has_expression_return_value,
        expression: state.expression_return_value,
        procHasReturn: state.proc_has_return_value,
        procReturn: state.proc_return_value,
    };
    const savedNProcCalls = runner.n_procedure_calls;
    const savedNWarp = runner.n_warp_iterations;
    const baseStackLen = Array.isArray(state.proc_stack) ? state.proc_stack.length : 0;
    const runMgr = runner.run_mgr;
    const wasBlocked = !!(runMgr && runMgr.running_interpreter_was_blocked);

    try {
        if (wasBlocked) runMgr.running_interpreter_was_blocked = false;
        if (typeof runner.reset_subtree_state === "function") {
            try {
                runner.reset_subtree_state(childBlock);
            } catch (_) {}
        }

        runner.current_frame = frame;
        runner.current_block = childBlock;
        frame.current_block = childBlock;
        state.proc_stack_changed = false;
        state.has_expression_return_value = false;
        state.expression_return_value = undefined;

        let completed = false;
        let yielded = false;
        let guard = 0;

        while (!yielded) {
            if (++guard > 1000000) break;

            if (state.proc_stack_changed) {
                state.proc_stack_changed = false;
                const topFrame = runner.get_stack_frame();
                runner.current_frame = topFrame;
                runner.current_block = topFrame.current_block;
                if (topFrame === frame && runner.current_block === parentBlock) {
                    completed = true;
                    break;
                }
                const maxCalls = runner.max_procedure_calls_per_interpreter_step;
                if (maxCalls != undefined && runner.n_procedure_calls > maxCalls) {
                    yielded = true;
                    break;
                }
            }

            if (runner.current_frame === frame && runner.current_block === parentBlock) {
                completed = true;
                break;
            }

            const block = runner.current_block;
            if (!block) break;

            const res = runner.step_eval_dispatch();
            // 0 Break / 1 Done / 2 Yield / 3 Finish，4-9 带 kind 的对象
            if (res === 2 || res === 3) {
                yielded = true;
                break;
            }
            if (res === 0) {
                const util = runner.util || {};
                const loopBlock = util.block?.get_first_ancestor_satisfying?.(
                    block,
                    util.block?.is?.loop_block,
                );
                if (!loopBlock) break;
                const cache = runner.current_frame.dynamic_data?.[loopBlock.id]?.break_cache;
                if (cache) {
                    runner.current_frame.n_warp_parents = cache.n_warp_parents;
                    runner.current_frame.target_entity_id = cache.target_entity_id;
                }
                runner.reset_subtree_state(loopBlock);
                runner.current_block = loopBlock;
                runner.current_frame.current_block = loopBlock;
                continue;
            }
            if (!res || typeof res !== "object") break;

            switch (res.kind) {
                case 4: // EvalArg
                case 5: // EvalChild
                case 6: // EvalWarp
                case 7: // EvalTell
                    runner.current_frame.current_block = res.block;
                    runner.current_block = res.block;
                    break;
                case 8: // ProcedureCall
                    runner.push_onto_proc_stack(
                        res.proc_id,
                        res.parameters,
                        runner.current_frame.target_entity_id,
                        runner.current_block.id,
                    );
                    break;
                case 9: // ProcedureReturn
                    if (runner.current_frame === frame || state.proc_stack.length <= baseStackLen) {
                        yielded = true;
                        break;
                    }
                    state.proc_stack.pop();
                    if (res.has_return_value) {
                        state.proc_has_return_value = true;
                        state.proc_return_value = res.return_value;
                    } else {
                        state.proc_has_return_value = false;
                        state.proc_return_value = undefined;
                    }
                    state.proc_stack_changed = true;
                    break;
                case 1: { // Done
                    const current = runner.current_block;
                    if (res.has_value) {
                        state.expression_return_value = res.value;
                        state.has_expression_return_value = true;
                    }
                    runner.current_frame.dynamic_data[current.id] = {};
                    const mustYield = !res.never_needs_to_yield && runner.must_yield();
                    const next = runner.next_block();
                    if (!next) {
                        if (runner.current_frame !== frame && state.proc_stack.length > baseStackLen) {
                            state.proc_stack.pop();
                            state.proc_stack_changed = true;
                            break;
                        }
                        completed = true;
                        yielded = true;
                        break;
                    }
                    runner.current_frame.current_block = next;
                    runner.current_block = next;
                    if (mustYield) yielded = true;
                    break;
                }
                default:
                    yielded = true;
                    break;
            }
        }
        return completed;
    } finally {
        if (wasBlocked && runMgr) runMgr.running_interpreter_was_blocked = true;
        if (Array.isArray(state.proc_stack) && state.proc_stack.length > baseStackLen) {
            state.proc_stack.length = baseStackLen;
        }
        state.proc_stack_changed = savedState.procStackChanged;
        state.has_expression_return_value = savedState.hasExpression;
        state.expression_return_value = savedState.expression;
        state.proc_has_return_value = savedState.procHasReturn;
        state.proc_return_value = savedState.procReturn;
        runner.n_procedure_calls = savedNProcCalls;
        runner.n_warp_iterations = savedNWarp;
        runner.current_frame = savedFrame;
        runner.current_block = savedBlock;
        frame.current_block = savedFrameBlock;
    }
}

/**
 * 给 DebugRunner 实例的 domain_functions 包一层，在调用扩展 domain function
 * 之前把语句槽回调挂进 params。
 * @param {any} runner DebugRunner 实例
 * @returns {any} 原 runner
 */
function wrapDebugRunner(runner) {
    if (!runner || runner.__cueExtStatementDebugWrapped) return runner;
    runner.__cueExtStatementDebugWrapped = true;
    const raw = runner.domain_functions;
    if (!raw || typeof raw !== "object") return runner;

    const wrapped = {};
    for (const type of Object.keys(raw)) {
        const fn = raw[type];
        if (typeof fn !== "function") {
            wrapped[type] = fn;
            continue;
        }
        wrapped[type] = function (params, ...rest) {
            const block = runner.current_block;
            if (params && typeof params === "object" && block) {
                const names = statementNamesForAst(block);
                if (names && names.length) {
                    const children = Array.isArray(block.child_block) ? block.child_block : [];
                    const frame = runner.current_frame;
                    names.forEach((name, index) => {
                        const child = children[index];
                        if (!child) {
                            params[name] = function () {};
                            return;
                        }
                        params[name] = function () {
                            return runDebugChild(runner, block, child, frame);
                        };
                    });
                }
            }
            return fn.apply(raw, [params, ...rest]);
        };
    }
    runner.domain_functions = wrapped;
    return runner;
}

/**
 * 给 RuntimeManager 的 drf（DebugRunnerFactory）打补丁。
 * 必须在点击积木（真正创建 DebugRunner）之前安装。
 * @param {any} runMgr 宿主 RuntimeManager
 * @returns {boolean} 是否找到并处理了 drf
 */
export function installDebugRunnerInjection(runMgr) {
    const drf = runMgr && runMgr.drf;
    if (!drf || typeof drf.create !== "function") return false;
    if (drf.__cueExtStatementDebugInjected) return true;
    const origCreate = drf.create;
    drf.create = function (...args) {
        const runner = origCreate.apply(this, args);
        try {
            wrapDebugRunner(runner);
        } catch (e) {
            error("扩展语句槽调试解释器注入失败", e);
        }
        return runner;
    };
    drf.__cueExtStatementDebugInjected = true;
    log("扩展语句槽调试解释器注入完成");
    return true;
}

/**
 * 给编译器实例打补丁（幂等）。返回是否已安装/无需再等。
 * @param {any} runMgr 宿主 RuntimeManager
 * @returns {boolean} 找到编译器并处理完成返回 true；还没就绪返回 false
 */
export function installCompilerInjection(runMgr) {
    const compiler = findOptiCompiler(runMgr);
    if (!compiler) return false;
    installDebugRunnerInjection(runMgr);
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
