// Kitten N Player 适配器（kn.codemao.cn/player 与 cue-p.pages.dev）。
// 与编辑器共享 webpack 捕获、heart 获取与 .bcmkn 拦截逻辑，仅不注入菜单按钮。

import { KnAdapter } from "./kn.js";

export class KnPlayerAdapter extends KnAdapter {
    async addMenuButton(text) {
        // Player 无菜单，不注入
        return undefined;
    }
}

export const knPlayer = new KnPlayerAdapter();
