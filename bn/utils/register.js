// 批量注册积木与简单事件触发。

import { blockObjects, rootBlockChecks, appendBlockObjects } from "./state.js";
import { defineEventParam } from "./params.js";
import { waitHook } from "./wait.js";


export function regBlocks(blocks) {
    appendBlockObjects(blocks);
    blocks.forEach(block => {
        // 对于事件参数的特殊处理
        if (block.EventParam) {
            rootBlockChecks.push({
                blockType: block.type,
                rootBlockTypes: [block.EventParam.eventBlockId],
            });
            defineEventParam(block.type, block.text, block.EventParam.colorId);
            block = {
                type: block.type,
                message0: block.text,
                args0: [],
                colour: `%{BKY_${block.EventParam.colorId}}`,
                output: "String",
            };
        }
        // 防止有人漏写了
        if (!block.args0) block.args0 = [];
        // 注册积木
        Blockly.Blocks[block.type] = {
            init: function () {
                this.jsonInit(block);
            },
        };
    });
}
/**
 * 触发一个简单的事件
 * @param {string} name 事件名称
 * @param {object} params 参数(可选)
 */
export function emitSimpleEvent(name, params = {}) {
    (async function () {
        const Runtime = await waitHook("Runtime");
        Runtime.get_webview_runtime().send_action({
            id: name,
            namespace: "",
            parameters: params,
        });
    })();
}
