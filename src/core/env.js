// 环境标识与探测。仅此处定义各环境枚举，业务模块不直接 switch env，
// 环境差异通过 src/adapters 下的具体 adapter 实现。

export const SCRIPT_NAME = "CUEL";

export const ENV = {
    KITTEN3: "kitten",
    KITTEN3_PLAYER: "kitten-p",
    KITTEN4: "kitten4",
    KITTEN4_PLAYER: "kitten4-p",
    KN: "kn",
    KN_PLAYER: "kn-p",
    KNN: "knn",
    BN: "bn",
    BN_PLAYER: "bn-p",
    CCN: "ccn",
    CCN_PLAYER: "ccn-p",
};

/**
 * 当前环境标识。
 * 探测顺序：meta[name=env] 覆盖 → BN（BetterNemoVersion）→ Nemo 播放器 → KN Player → 默认取域名首段。
 */
export const env = (() => {
    const meta = document.querySelector("meta[name=env]");
    if (meta) return meta.getAttribute("content");
    try {
        if (BetterNemoVersion) return ENV.BN;
    } catch (e) {}
    // Nemo 网页播放器：nemo.codemao.cn/w/<WORK_ID>
    if (/^(?:(?:test|dev)-)?nemo\.codemao\.cn$/.test(location.hostname) && /^\/w(?:\/|$)/.test(location.pathname)) return ENV.BN_PLAYER;
    if (location.host.split(".")[0] === ENV.KN && location.pathname.startsWith("/player")) return ENV.KN_PLAYER;
    if (location.hostname === "cue-p.pages.dev") return ENV.KN_PLAYER;
    // KN Next（knn.pickcat.dao3.fun）：KittenN 编辑器的重制版，但底层是 Vite/ESM + Blink + 新 heart，
    // 与旧 KN 的 webpack/Blockly 完全不同，单独作为一个环境
    if (location.hostname === "knn.pickcat.dao3.fun" || /^knn\./.test(location.hostname)) return ENV.KNN;
    if (['neko.codemao.cn', 'kn.nct-test.com'].includes(location.hostname) || location.hostname.endsWith('kn.codemao.cn')) return ENV.KN;
    // 编程猫网页播放器：/new 为 K4 播放器，/old 为 K3 播放器
    if (/^(?:(?:test|dev)-)?player\.codemao\.cn$/.test(location.hostname)) {
        if (/^\/new(?:\/|$)/.test(location.pathname)) return ENV.KITTEN4_PLAYER;
        if (/^\/old(?:\/|$)/.test(location.pathname)) return ENV.KITTEN3_PLAYER;
    }
    return location.host.split(".")[0];
})();

export function isEnv(...names) {
    return names.includes(env);
}
