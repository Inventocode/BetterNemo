// Kitten N Player 适配器（kn.codemao.cn/player 与 cue-p.pages.dev）。
// 与编辑器共享 webpack 捕获、heart 获取与 .bcmkn 拦截逻辑，仅不注入菜单按钮。

import { KnAdapter } from "./kn.js";
import { tapFirstSelector } from "./base.js";

export class KnPlayerAdapter extends KnAdapter {
    async addMenuButton(text) {
        // Player 无菜单，不注入
        return undefined;
    }

    autoRun() {
        // KN 播放器：封面播放按钮同时绑定了 click / touchstart，统一走 tap
        return tapFirstSelector(["#playerStart", ".CUI-player-cover-play-btn"]);
    }
}

export const knPlayer = new KnPlayerAdapter();
