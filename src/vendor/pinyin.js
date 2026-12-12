// 汉字转拼音（无音调，小写）。算法移植自 tiny-pinyin@1.3.2（MIT License, Copyright (c) 2017 Creeper）。
// 思路：按 zh-CN 拼音顺序二分查找 Android HanziToPinyin 的边界表，命中即取对应音节。
// 若运行时不支持 Intl.Collator 的 zh-CN 排序，则原样返回字符（拼音匹配自动降级）。

import { UNIHANS, PINYINS, EXCEPTIONS } from "./pinyin-dict.js";

const FIRST_UNIHAN = "\u963f"; // 阿，拼音表起点
const LAST_UNIHAN = "\u9fff"; // 鿿，拼音表终点，用于快速排除表外字符

let collator;
let supported = null;

/** 当前运行时是否支持拼音比较 */
export function isPinyinSupported() {
    if (supported !== null) return supported;
    supported = false;
    try {
        if (typeof Intl === "object" && Intl.Collator) {
            const probe = new Intl.Collator(["zh-Hans-CN", "zh-CN"]);
            // 只有排序真的按拼音生效，二分查找边界表才有意义
            if (Intl.Collator.supportedLocalesOf(["zh-CN"]).length === 1) {
                collator = probe;
                supported = true;
            }
        }
    } catch (e) {
        supported = false;
    }
    return supported;
}

/** 单字转无音调大写拼音；非汉字原样返回 */
export function charToPinyin(ch) {
    if (ch.charCodeAt(0) < 256) return ch;
    if (!isPinyinSupported()) return ch;
    if (Object.prototype.hasOwnProperty.call(EXCEPTIONS, ch)) return EXCEPTIONS[ch];

    let offset = -1;
    let cmp = collator.compare(ch, FIRST_UNIHAN);
    if (cmp < 0) return ch;
    if (cmp === 0) offset = 0;

    if (offset < 0) {
        cmp = collator.compare(ch, LAST_UNIHAN);
        if (cmp > 0) return ch;
        if (cmp === 0) offset = UNIHANS.length - 1;
    }

    if (offset < 0) {
        let begin = 0;
        let end = UNIHANS.length - 1;
        while (begin <= end) {
            offset = ~~((begin + end) / 2);
            cmp = collator.compare(ch, UNIHANS[offset]);
            if (cmp === 0) break;
            if (cmp > 0) begin = offset + 1;
            else end = offset - 1;
        }
        if (cmp < 0) offset--;
    }

    return PINYINS[offset] || ch;
}

/** 整串转拼音（小写、无音调；非汉字字符原样保留） */
export function toPinyin(text) {
    return Array.from(String(text || ""))
        .map(charToPinyin)
        .join("")
        .toLowerCase();
}

/** 每个汉字取拼音首字母，用于「xz」这种缩写匹配；非汉字原样保留 */
export function toPinyinInitials(text) {
    return Array.from(String(text || ""))
        .map(ch => {
            const pinyin = charToPinyin(ch);
            return pinyin.length <= 1 ? pinyin : pinyin[0];
        })
        .join("")
        .toLowerCase();
}

// 多音字补充读音（只收积木文案里常见、且默认读音常被读错的字）
const POLYPHONES = {
    弹: ["TAN"], // 反弹
    重: ["CHONG"], // 重复执行
    调: ["TIAO"], // 调整
    传: ["ZHUAN"], // 传递
    长: ["ZHANG"], // 增长
    乐: ["YUE"], // 音乐
    觉: ["JIAO"], // 睡觉
    角: ["JUE"], // 角度
    削: ["XUE"], // 削减
    还: ["HUAN"], // 还原
    行: ["HANG"], // 行列
    地: ["DE"], // 慢慢地
    得: ["DEI"], // 得
    着: ["ZHAO"], // 着火
    会: ["KUAI"], // 会计
    便: ["PIAN"], // 便宜
    藏: ["ZANG"], // 宝藏
    系: ["JI"], // 系鞋带
    落: ["LA"], // 落下
    了: ["LIAO"], // 了解
    的: ["DI"], // 目的
    处: ["CHU"], // 处理
    相: ["XIANG"], // 相同
    种: ["ZHONG"], // 种类
    空: ["KONG"], // 空白
    应: ["YING"], // 应该
    少: ["SHAO"], // 多少
    发: ["FA"], // 发送
};

/** 某个字的候选读音（默认读音在前） */
export function readingsOf(ch) {
    const base = charToPinyin(ch);
    const extra = POLYPHONES[ch];
    if (!extra) return [base];
    const out = [base];
    for (const reading of extra) if (!out.includes(reading)) out.push(reading);
    return out;
}

const PUNCT = /[^0-9a-z\u4e00-\u9fff]/;

/**
 * 生成整串拼音的所有组合（多音字展开，最多 limit 个），用于「全拼」匹配。
 * 例：toPinyinVariants("重复执行") → ["zhongfuzhixing", "chongfuzhixing"]
 */
export function toPinyinVariants(text, limit = 6) {
    return buildVariants(text, limit, reading => reading);
}

/**
 * 生成整串拼音首字母的所有组合，用于「缩写」匹配。
 * 例：toPinyinInitialVariants("重复执行") → ["zfzx", "cfzx"]
 */
export function toPinyinInitialVariants(text, limit = 6) {
    return buildVariants(text, limit, reading => reading.slice(0, 1));
}

function buildVariants(text, limit, pick) {
    let variants = [""];
    for (const ch of Array.from(String(text || ""))) {
        if (PUNCT.test(ch)) continue;
        const readings = readingsOf(ch).map(pick);
        if (readings.length === 1) {
            for (let i = 0; i < variants.length; i++) variants[i] += readings[0];
            continue;
        }
        const next = [];
        for (const variant of variants) {
            for (const reading of readings) {
                if (next.length >= limit) break;
                next.push(variant + reading);
            }
        }
        variants = next;
    }
    return Array.from(new Set(variants.map(v => v.toLowerCase())));
}
