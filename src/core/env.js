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
    BN: "bn",
    BN_PLAYER: "bn-p",
    CCN: "ccn",
    CCN_PLAYER: "ccn-p",
};

/**
 * 当前环境标识。
 * 探测顺序：meta[name=env] 覆盖 → BN（BetterNemoVersion）→ KN Player → CUE Player → 默认取域名首段。
 */
export const env = (() => {
    const meta = document.querySelector("meta[name=env]");
    if (meta) return meta.getAttribute("content");
    try {
        if (BetterNemoVersion) return ENV.BN;
    } catch (e) {}
    if (location.host.split(".")[0] === ENV.KN && location.pathname.startsWith("/player")) return ENV.KN_PLAYER;
    if (location.hostname === "cue-p.pages.dev") return ENV.KN_PLAYER;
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
