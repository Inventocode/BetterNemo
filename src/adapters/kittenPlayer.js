// Kitten3 网页播放器（player.codemao.cn/old/WORK_ID）适配器。
// webpack 捕获与 heart 获取沿用 Kitten 编辑器；播放器没有编辑区/工具箱，
// 扩展安装走「无 Blockly」模式，只注册运行时 domain function。

import { KittenAdapter } from "./kitten.js";
import { tapFirstSelector } from "./base.js";
import { heart } from "../core/store.js";

export class KittenPlayerAdapter extends KittenAdapter {
    hasBlockEditor() {
        return false;
    }

    onExtInstalled() {
        // 旧播放器可能在扩展安装前就把作品编译进程序缓存（缺失的扩展积木被编译成 no-op），
        // 清掉缓存让开播时重新编译，才能调用到刚注册的扩展 domain function。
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
        // K3 网页播放器：封面上的播放按钮（未加载完时点击会登记 auto_play，加载完自动开始）
        return tapFirstSelector([".CUI-player-cover-play-btn", "#playerStart"]);
    }
}

export const kittenPlayer = new KittenPlayerAdapter();
