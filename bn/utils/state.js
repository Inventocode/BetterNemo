// 扩展积木注册表（保持 window 同名全局，兼容历史扩展）。

export let blockObjects = [];
export let rootBlockChecks = [];
window.blockObjects = blockObjects;
window.rootBlockChecks = rootBlockChecks;

/** 追加积木定义（原实现是整体替换数组，这里保持同样语义并同步 window） */
export function appendBlockObjects(blocks) {
    blockObjects = blockObjects.concat(blocks);
    window.blockObjects = blockObjects;
}
