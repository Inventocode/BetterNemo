// Kitten4 网页播放器（player.codemao.cn/new/WORK_ID）适配器。
// 新版播放器没有加载 Blockly，扩展安装走「无 Blockly」模式，只注册运行时 domain function。

import { Kitten4Adapter } from "./kitten4.js";
import { tapFirstSelector } from "./base.js";
import { heart } from "../core/store.js";

export class Kitten4PlayerAdapter extends Kitten4Adapter {
    hasBlockEditor() {
        return false;
    }

    onExtInstalled() {
        // 作品在扩展安装前可能已编译过，清掉程序缓存保证重启/开播时重新编译
        try {
            const runMgr = (heart.runtime_manager || heart.get_runtime_manager?.())?.run_mgr;
            runMgr?.orf?.program_cache?.clear?.();
        } catch (e) {}
    }

    async reloadToolbox() {}

    async addMenuButton(text) {
        // 播放器没有菜单
        return undefined;
    }

    applyFix() {}

    autoRun() {
        // K4 网页播放器：与 K3 相同的封面播放按钮
        return tapFirstSelector([".CUI-player-cover-play-btn", "#playerStart"]);
    }
}

export const kitten4Player = new Kitten4PlayerAdapter();
