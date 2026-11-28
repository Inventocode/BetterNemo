// Adapter 注册表：按 env 选取对应实现。

import { env } from "../core/env.js";
import { kitten } from "./kitten.js";
import { kitten4 } from "./kitten4.js";
import { kn } from "./kn.js";
import { knPlayer } from "./knPlayer.js";
import { bn } from "./bn.js";

const REGISTRY = {
    kitten,
    kitten4,
    kn,
    "kn-p": knPlayer,
    bn,
};

/** 当前环境对应的 adapter 实例 */
export const adapter = REGISTRY[env];

export { kitten, kitten4, kn, knPlayer, bn };
