// WebView 调试通道：手机测试环境下把 console 与未捕获错误转发到本地 WS 服务器。
// 生产环境（BetterNemoVersion 正常）不会启用。

import { isPhoneTestEnv, WS_DEBUG_SERVER } from "./env.js";

/** 稳定的发送器引用：重连时只替换 send，避免外部持有旧引用 */
export const debugServer = { send: () => {} };

export function startDebugServer() {
    if (!isPhoneTestEnv()) return;

    function reconnect() {
        console.log("重连");
        const ws = new WebSocket(WS_DEBUG_SERVER);
        debugServer.send = (...args) => ws.send(...args);
        ws.onclose = reconnect;
        ws.onopen = () => ws.send('{"type":"WS","data":["已连接"]}');
    }
    reconnect();

    (function () {
        "use strict";

        // 防止重复注入
        if (window.__consoleForwarded) return;
        window.__consoleForwarded = true;

        // 保存原始方法（防止递归）
        const originals = {};
        ["log", "info", "debug", "warn", "error", "trace"].forEach(function (level) {
            originals[level] = console[level] ? console[level].bind(console) : null;
        });

        // 模拟场景用的原始引用，避免 send 内部调用 console 造成递归
        window.__originConsoleLog = originals.log;

        let sending = false; // 防止 debugServer.send 内部打印导致无限递归

        // 安全序列化，处理循环引用 / Error / BigInt / Function
        function serialize(value) {
            const seen = new WeakSet();
            try {
                return JSON.stringify(value, function (key, val) {
                    if (typeof val === "object" && val !== null) {
                        if (seen.has(val)) return "[Circular]";
                        seen.add(val);
                    }
                    if (typeof val === "function") return "[Function " + (val.name || "anonymous") + "]";
                    if (typeof val === "bigint") return val.toString() + "n";
                    if (val instanceof Error) {
                        return { name: val.name, message: val.message, stack: val.stack };
                    }
                    return val;
                });
            } catch (e) {
                try {
                    return String(value);
                } catch (_) {
                    return "[Unserializable]";
                }
            }
        }

        // 把参数数组转成字符串数组
        function format(args) {
            return Array.prototype.map.call(args, function (a) {
                if (typeof a === "string") return a;
                if (a instanceof Error) return a.stack || a.name + ": " + a.message;
                return serialize(a);
            });
        }

        // 核心转发
        function forward(type, args) {
            if (sending) return;
            let payload;
            try {
                payload = JSON.stringify({ type: type, data: format(args) });
            } catch (e) {
                payload = JSON.stringify({ type: type, data: ["[序列化失败]"] });
            }
            sending = true;
            try {
                if (typeof debugServer !== "undefined" && debugServer && typeof debugServer.send === "function") {
                    debugServer.send(payload);
                }
            } catch (e) {
                // 静默失败，避免影响业务
            } finally {
                sending = false;
            }
        }

        // 劫持各日志方法
        ["log", "info", "debug", "warn", "error", "trace"].forEach(function (level) {
            if (!originals[level]) return;
            console[level] = function () {
                forward(level, arguments);
                return originals[level].apply(null, arguments);
            };
        });

        // 额外捕获：全局错误 & 未处理的 Promise rejection
        window.addEventListener("error", function (e) {
            forward("error", [e.message, e.filename + ":" + e.lineno + ":" + e.colno, e.error]);
        });

        window.addEventListener("unhandledrejection", function (e) {
            forward("error", ["Unhandled Promise Rejection", e.reason]);
        });
    })();
}
