import { ENV, isEnv } from "../core/env.js";
import { log, error, isPlayer } from "../core/utils.js";
import { webpackReq, heart } from "../core/store.js";
import { adapter } from "../adapters/index.js";
import { reloadToolbox } from "./toolbox.js";
import { installExt } from "./install.js";
import { addExtImportBtn } from "./import.js";
import { hijackXhrReq } from "./workdata.js";
import { extShop } from "../ui/shop.js";
import { knPro } from "./kn/knpro.js";
import { betterNemo } from "./bn.js";
import { fixBug } from "./fix.js";
import { maybeShowUpdateDialog } from "../ui/changelog.js";

// ==================== 主函数 ====================

/**
 * 主入口函数
 * 按顺序获取依赖、安装示例扩展、启动工具箱刷新
 */
async function main() {
    if (!isEnv(ENV.BN)) {
        log("获取 webpack require...");
        // 获取 webpack require
        if (!webpackReq && !(await adapter.getWebpackReq())) {
            error("无法获取 webpack require");
            return;
        }
    }
    if (isEnv(ENV.KN, ENV.KN_PLAYER)) knPro();

    log("获取 heart...");

    // 获取 heart 核心对象
    await adapter.getHeart();
    while (!heart) {
        await adapter.getHeart();
        await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    log("成功获取 heart", heart);
    // 暴露 heart 到全局
    window.heart = heart;

    heart.event_bus.error.all.immediate.sub((e) => {
        // knNewToast(e.error.stack, "icn_error");
        error(e.error.stack);
    });

    if (isEnv(ENV.BN)) betterNemo();

    (async () => {
        const getCreateFunc = () =>
            heart?.runtime_manager?.run_mgr?.interpreter_factory?.create;
        while (!getCreateFunc())
            await new Promise((resolve) => requestAnimationFrame(resolve));
        const createInterpreter = getCreateFunc();
        heart.runtime_manager.run_mgr.interpreter_factory.create = function (
            t,
            e,
            i,
            o,
            r,
            n,
            a,
            _,
            c,
        ) {
            const interpreter = createInterpreter.apply(this, [
                t,
                e,
                i,
                o,
                r,
                n,
                a,
                _,
                c,
            ]);
            const optiCompiler = this.program_cache.opti_compiler;
            const getStepArgs = interpreter.get_step_args;
            interpreter.get_step_args = function () {
                const args = getStepArgs.apply(this, arguments);
                this.__step_args = args;
                // log(arguments, "step args", args);
                return args;
            };
            const compileStatement = optiCompiler.compile_statement;
            optiCompiler.compile_statement = function (ast) {
                if (!ast) return { statements: "" };
                if (
                    ast.type === "ext_DEBUG_func" &&
                    typeof ast.child_block === "object" &&
                    ast.child_block[0]
                ) {
                    const break_id = this.state.push_breakable();
                    const push = this.state.push_yield_level(ast);
                    const r = this.compile_statement(ast.child_block[0]);
                    const yield_reset = this.state.create_yield_reset_point();
                    const iter_yield =
                        this.state.create_iteration_yield_point();
                    const pop = this.state.pop_yield_level(ast);
                    this.state.pop_breakable();
                    const stepArgs = interpreter.__step_args;
                    window.__cue_func = {
                        ext_DEBUG_func: (codeBlock) => {
                            setTimeout(() => {
                                codeBlock();
                            }, 10);
                        }
                    };
                    return {
                        statements: [
                            "__cue_func.ext_DEBUG_func(()=>{",
                            push,
                            r.statements,
                            yield_reset,
                            iter_yield,
                            pop,
                            "});",
                        ],
                    };
                }
                const code = compileStatement.apply(this, [ast]);
                return code;
            };
            log("interpreter", interpreter, "optiCompiler", optiCompiler);
            return interpreter;
        };
    })();

    (async () => {
        while (!heart.runtime_manager.run_mgr.send_action)
            await new Promise((resolve) => requestAnimationFrame(resolve));
        const sa = heart.runtime_manager.run_mgr.send_action;
        heart.runtime_manager.run_mgr.send_action = function () {
            const result = sa.apply(this, arguments);
            log(...arguments, "sa", result);
            return result;
        };
    })();

    fixBug();
    hijackXhrReq();

    if (!isPlayer()) {
        if (!isEnv(ENV.BN)) {
            addExtImportBtn();
            extShop();
        }
        // 初次加载工具箱
        await reloadToolbox();
        // 定时刷新工具箱
        setInterval(() => reloadToolbox(), 2000);
    }
    async function testExtension(file) {
        installExt(
            await (await fetch("http:/localhost:8080/" + file)).text(),
            false,
            file,
        );
    }
    if (
        window.__DEBUG__ &&
        !isPlayer() &&
        !new URLSearchParams(location.search).has("workId")
    ) {
        // testExtension('MY_EXTENSION.cue.js');
        // testExtension('源码云空间.cue.js');
        // testExtension("other/柠支付.cue.js");
        testExtension("other/调试.cue.js");
    }
    maybeShowUpdateDialog().catch(error);
}

export { main };
