// 事件（action）注册。

import { regDomainFunction } from "./blocks.js";

/**
 * 注册一个事件
 * @param {object} action_type 事件对象
 */
export function regAction(action_type) {
    const registry = window.get_run_mgr().registry;
    var r = {
        namespace: "",
        id: action_type.id,
    };
    if (action_type.statefulness !== void 0) {
        r.statefulness = action_type.statefulness;
    }
    registry.register_action_type(r);
    action_type.responder_blocks.forEach(function (r) {
        registry.register({
            namespace: "",
            id: r.id,
            respond: {
                to_action: {
                    namespace: "",
                    id: action_type.id,
                },
                type: r.type,
                async: r.async,
                priority: r.priority,
                entity_specific: action_type.entity_specific,
                trigger_function: r.trigger_function,
                filter_arg_names: r.filter_arg_names,
            },
        });
    });
    return;
}
window["customEvents"] = [];
/**
 * 注册一个简单事件
 * @param {string} eventBlockId 事件积木ID
 */
export function regSimpleEvent(eventBlockId) {
    regAction({
        id: eventBlockId,
        entity_specific: false,
        responder_blocks: [
            {
                id: eventBlockId,
                type: "action",
                async: false,
            },
        ],
    });
    regDomainFunction(eventBlockId, () => {});
    // window['customEvents'].push(eventBlockId);
}
export function checkRootBlock({ blockType = "", rootBlockTypes = [] }) {
    Blockly.mainWorkspace
        .get_all_blocks()
        .filter(block => block.type == blockType)
        .forEach(block => {
            if (block.get_colour() != Blockly.theme.disabled_color.fill) block._color = block.get_colour();
            if (block.get_root_block())
                if (rootBlockTypes.includes(block.get_root_block().type))
                    if (block._color) {
                        block.set_colour(block._color);
                        return;
                    }
            block.set_colour(Blockly.theme.disabled_color.fill);
        });
}
