// 在 Object.prototype 上按模块路径埋点，从宿主 webpack 手里接管内部模块。
// 必须在宿主 workspace bundle 执行之前安装。

export function hook(id, name, getThis = false) {
    var ready = false;
    var map = new Map();
    var proxy = {
        configurable: true,
        get: function () {
            return map.get(this);
        },
        set: function (value) {
            map.set(this, value);
            if (!getThis) window[name] = value;
            else window[name] = this;
            ready = true;
            return void 0;
        },
    };
    Object.defineProperty(Object.prototype, id, proxy);
}

/** 安装全部模块钩子（顺序与宿主 bundle 的模块 ids 对应，勿随意调整） */
export function installHooks() {
hook("./src/webview/runtime/index.ts", "HookRuntime");
hook("./src/common/redux/index.ts", "HookRedux");
hook("./node_modules/@crc/stage/build/core/actors/brush.js", "HookBrush");
hook("./node_modules/@crc/stage/build/core/utils/index.js", "HookUtils");
hook("./node_modules/@crc/blink/dist/core/di/index.js", "HookDi");
hook("./node_modules/@crc/blink/dist/blocks/defs.js", "HookBlocksDefs");
hook("./node_modules/@crc/stage/build/core/scenes/scene.js", "HookScene");
hook("./src/i18n/zh_CN.ts", "HookMsgZhCN");
hook("./src/webview/bridge/index.ts", "HookBridge");
hook("./src/webview/bridge/messages.ts", "HookBridgeMsg");
hook("./node_modules/@crc/heart/build/opti/compiler.js", "HookOptiCompiler");
hook("./node_modules/@crc/stage/build/core/physics/actor_body.js", "HookActorBody");
hook("./node_modules/dsbridge/index.js", "HookDsbridge");
hook("./node_modules/@crc/blink/dist/core/singletons/theme.js", "HookTheme");
hook("./src/i18n/index.ts", "HookI18n");
}
