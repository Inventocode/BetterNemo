// 共享可变状态：宿主运行时对象、扩展注册表、KN 相关对象。

export const kn = {};
window.kn = kn;

/** 已加载的扩展，key 为扩展 type */
export const exts = {};

/** 积木 type -> 解释器函数的映射 */
export const extBlockFunc = {};

/** 宿主 webpack require 函数（由 adapter 在 getWebpackReq 中赋值） */
export let webpackReq;
export function setWebpackReq(v) {
    webpackReq = v;
}

/** heart 核心运行时对象（由 adapter 在 getHeart 中赋值） */
export let heart;
export function setHeart(v) {
    heart = v;
}
