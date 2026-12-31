// Adapter 基类：定义所有宿主环境差异的统一接口。
// 每个具体环境（kitten/kitten4/kn/kn-player/bn）实现一个子类，
// 业务模块只依赖本接口，不写 switch(env)。

export class Adapter {
    /**
     * 捕获宿主 webpack require 函数。
     * @returns {Promise<boolean>} 是否成功
     */
    async getWebpackReq() {
        return false;
    }

    /**
     * 获取 heart 核心运行时对象。
     * @returns {Promise<boolean>} 是否成功
     */
    async getHeart() {
        return false;
    }

    /**
     * 刷新 Blockly 工具箱（挂载扩展分类节点）。
     */
    async reloadToolbox() {}

    /**
     * 宿主是否有积木编辑区（Blockly）。网页播放器没有编辑区，
     * 扩展安装时跳过积木定义与工具箱生成，只保留运行时注册。
     * @returns {boolean}
     */
    hasBlockEditor() {
        return true;
    }

    /**
     * 向宿主菜单注入一个按钮。
     * @param {string} text 按钮文字
     * @returns {Promise<Element|undefined>} 按钮元素
     */
    async addMenuButton(text) {
        return undefined;
    }

    /**
     * 拦截并改写 XHR 请求（保存/加载作品时注入扩展数据）。
     * @param {Object} ctx { url, body, originalSend, thisArg, xhr }
     * @returns {*} 若返回特殊标记则跳过默认发送
     */
    interceptXhr(ctx) {
        return undefined;
    }

    /**
     * 应用宿主特定的样式/行为修复。
     */
    applyFix() {}

    /**
     * 扩展安装完成后的宿主钩子（例如清理已缓存的编译结果，让新注册的扩展积木生效）。
     */
    onExtInstalled() {}

    /**
     * 获取某个 entity 的舞台目标对象（KN/KN Player）。
     * @param {string} entityId
     * @returns {*}
     */
    getStageTarget(entityId) {
        return undefined;
    }
}
