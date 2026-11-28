// 等待宿主模块/全局/工作区就绪的异步探针。

export const isBlocklyLoaded = async () => {
    while (!window["Blockly"]) {
        await new Promise(resolve => requestAnimationFrame(resolve));
    }
    return Blockly;
};
/**
 * 异步获取Workspace
 * @returns WorkspaceSvg
 */
export const isBlocklyMainworkspaceLoaded = async () => {
    await isBlocklyLoaded();
    while (!Blockly.mainWorkspace) {
        await new Promise(resolve => requestAnimationFrame(resolve));
    }
    return Blockly.mainWorkspace;
};
/**
 * 异步获取Toolbox
 * @returns Toolbox
 */
export const isToolboxLoaded = async () => {
    while (!Blockly.mainWorkspace.get_toolbox()) {
        await new Promise(resolve => requestAnimationFrame(resolve));
    }
    return Blockly.mainWorkspace.get_toolbox();
};
export const isElementLoaded = async element => {
    while (!document.querySelector(element)) {
        await new Promise(resolve => requestAnimationFrame(resolve));
    }
    return document.querySelector(element);
};
/**
 * 异步获取RunMgr
 * @returns RunMgr
 */
export const isRunmgrHooked = async () => {
    while (!window.get_run_mgr()) {
        await new Promise(resolve => requestAnimationFrame(resolve));
    }
    return window.get_run_mgr();
};
/**
 * 异步获取某个模块
 * @param {string} name 在hook部分中定义的模块别名
 * @returns Module
 */
export const waitHook = async name => {
    while (!window["Hook" + name]) {
        await new Promise(resolve => requestAnimationFrame(resolve));
    }
    return window["Hook" + name].exports;
};
/**
 * 异步获取某个全局对象
 * @param {string} name 全局对象名
 * @returns any
 */
export const waitGetGlobal = async name => {
    while (!window[name]) {
        await new Promise(resolve => requestAnimationFrame(resolve));
    }
    return window[name];
};
