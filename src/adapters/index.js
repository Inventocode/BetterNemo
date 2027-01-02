// Adapter 注册表：按 env 选取对应实现。

import { env } from "../core/env.js";
import { kitten } from "./kitten.js";
import { kittenPlayer } from "./kittenPlayer.js";
import { kitten4 } from "./kitten4.js";
import { kitten4Player } from "./kitten4Player.js";
import { kn } from "./kn.js";
import { knPlayer } from "./knPlayer.js";
import { knn } from "./knn.js";
import { bn } from "./bn.js";
import { bnPlayer } from "./bnPlayer.js";

const REGISTRY = {
    kitten,
    "kitten-p": kittenPlayer,
    kitten4,
    "kitten4-p": kitten4Player,
    kn,
    "kn-p": knPlayer,
    knn,
    bn,
    "bn-p": bnPlayer,
};

/** 当前环境对应的 adapter 实例 */
export const adapter = REGISTRY[env];

export { kitten, kittenPlayer, kitten4, kitten4Player, kn, knPlayer, knn, bn, bnPlayer };
