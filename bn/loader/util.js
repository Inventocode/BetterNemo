// 通用小工具：扩展管理日志、运行时 run_mgr 访问。

// --------------- 工具函数 ---------------
export function extensionMgrLog(...msg) {
    console.log(`%c BetterNemo %c %c 扩展管理 %c ${msg.join(" ")}`, "border-radius:5px;padding:2px;font-weight:bold;background: #20A5C4;color:white;", "", "border-radius:5px;padding:2px;font-weight:bold;background: #20A5C4;color:white;", "");
}
export function extensionMgrError(...msg) {
    console.log(`%c BetterNemo %c %c 扩展管理 %c ${msg.join(" ")}`, "border-radius:5px;padding:2px;font-weight:bold;background: #ff0000;color:white;", "", "border-radius:5px;padding:2px;font-weight:bold;background: #ff0000;color:white;", "");
}
export function get_run_mgr() {
    if (!window["HookRuntime"]) return;
    return HookRuntime.exports.get_webview_runtime().heart.runtime_manager.run_mgr;
}
