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
     * 注册扩展积木的 domain function。默认实现对应旧 KN / BN 的 registry 结构
     * （heart.registry.domain_function[name] 等）；KN Next 等新宿主由 adapter 覆写。
     * @param {any} stillHeart adapter 眼中的 heart 对象
     * @param {string} name 积木 type
     * @param {Function} func 解释器函数
     */
    registerDomainFunction(stillHeart, name, func) {
        const registry = stillHeart?.registry;
        if (!registry) return;
        registry.domain_function[name] = func;
        registry.domain_function_list.push(func);
        registry.domain_function_index[name] = registry.domain_function_types.push(name) - 1;
    }

    /**
     * 注册扩展事件对应的 action 与 responder。默认实现对应旧 KN / BN 结构。
     * @param {any} stillHeart adapter 眼中的 heart 对象
     * @param {string} id 事件积木 type
     * @param {Function} triggerFunction 旧宿主 responder 上的调试回调
     */
    registerAction(stillHeart, id, triggerFunction) {
        const registry = stillHeart?.registry;
        if (!registry) return;
        registry.register_action_type({ namespace: "", id });
        registry.register({
            namespace: "",
            id,
            respond: {
                to_action: { namespace: "", id },
                type: "action",
                async: false,
                entity_specific: false,
                trigger_function: triggerFunction,
            },
        });
    }

    /**
     * 通知宿主侧积木目录（如 KN Next 的 blocks.get 校验）登记扩展积木定义。
     * @param {any} ext 扩展对象（含 _blocks / events）
     */
    registerHostBlocks(ext) {}

    /**
     * 宿主的 host 积木目录是否需要额外清理（扩展卸载时调用）。
     * @param {string} extType 扩展 type
     */
    unregisterHostBlocks(extType) {}

    /**
     * 宿主是否有旧版 run_mgr（OptiCompiler / ConfigApi）。KN Next 的 RuntimeManager 直接管理运行时，
     * main.js 里针对 run_mgr 的编译器注入 / send_action 包装需要据此跳过。
     * @returns {boolean}
     */
    supportsRunManager() {
        return true;
    }

    /**
     * 扩展是否需要在宿主运行时内注册（保留旧 host 需要的编译器注入标记）。
     * @returns {boolean}
     */
    needsCompilerInjection() {
        return true;
    }

    /**
     * 保存/加载作品时改写 fetch 请求（KN Next 的扩展数据走 fetch JSON，而不是 XHR/七牛）。
     * @param {{url: string, method: string, bodyText: string|null, getWorkExtPayload: () => any, error: Function}} ctx
     * @returns {Promise<{body?: string}|undefined>|{body?: string}|undefined}
     */
    prepareFetchRequest(ctx) {
        return undefined;
    }

    /**
     * 处理 fetch 响应（from KNN 的扩展数据恢复等）。
     * @param {{url: string, method: string, response: Response, installWorkExtData: Function, error: Function}} ctx
     * @returns {Promise<Response|undefined>|Response|undefined}
     */
    handleFetchResponse(ctx) {
        return undefined;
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

    /**
     * 尝试触发宿主「运行 / 播放」入口（作品配置「自动运行」使用）。
     * @returns {boolean} 是否已触发
     */
    autoRun() {
        return false;
    }
}

/**
 * 依次查找并点击第一个匹配的选择器（各宿主运行按钮都走这里，方便统一兜底）。
 * @param {string[]} selectors
 * @returns {boolean} 是否点击了某个元素
 */
export function clickFirstSelector(selectors) {
    for (const selector of selectors) {
        try {
            const el = document.querySelector(selector);
            if (el) {
                el.click();
                return true;
            }
        } catch (e) {}
    }
    return false;
}

/**
 * 移动端宿主有些运行按钮只监听 touchstart（例如 KN 播放器的 #playerStart），
 * 这里同时补一个 touchstart 再 click，覆盖各类宿主绑定方式。
 * @param {string[]} selectors
 * @returns {boolean}
 */
export function tapFirstSelector(selectors) {
    for (const selector of selectors) {
        try {
            const el = document.querySelector(selector);
            if (!el) continue;
            try {
                el.dispatchEvent(new Event("touchstart", { bubbles: true, cancelable: true }));
            } catch (e) {}
            el.click();
            return true;
        } catch (e) {}
    }
    return false;
}
