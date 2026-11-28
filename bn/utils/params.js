// 事件参数积木。

import { waitHook } from "./wait.js";

/**
 * 获取事件参数
 * @param {args.utils} utils
 * @returns {object} 事件参数对象
 */
export function getEventParams(utils) {
    const action_parameters = utils.runtime_manager.interpreters[Object.keys(utils.runtime_manager.interpreters)[0]].action_parameters;
    if (action_parameters) {
        return action_parameters;
    }
    return undefined;
}
export async function defineEventParam(blockId, text, colorId) {
    const Di = await waitHook("Di");
    Blockly.define_block_with_object("__" + blockId, {
        init: function () {
            const __IS_PC__ = false;
            var thisBlock = this,
                LabelSerializable = Blockly.di_container.get(Di.BINDING.FieldLabelSerializable),
                CreateEvent = Blockly.di_container.get(Di.BINDING.CreateEvent),
                label = LabelSerializable({ text: text });
            label.on_mouse_down = function (e) {
                e.preventDefault();
            };
            this.append_dummy_input().append_field(label, "TEXT");
            this.set_output(true);
            this.set_inputs_inline(true);
            this.set_colour(Blockly.theme.block_color[colorId].fill, Blockly.theme.block_color[colorId].border);
            this.on_mouse_down = function (n) {
                var i = Blockly.events.get_group();
                if ((Blockly.events.set_group(i || !0), __IS_PC__ && 0 !== n.button)) return (n.preventDefault(), void n.stopPropagation());
                var a = thisBlock.workspace.get_gesture(n);
                if (a) {
                    var o = a.handle_move.bind(a),
                        s = a.handle_up.bind(a),
                        c = 0,
                        u = !1,
                        l = !0;
                    ((a.handle_move = function (i) {
                        if (u) o(i);
                        else if (c < 10) c++;
                        else if (((a.is_dragging_block = !0), l || __IS_PC__)) {
                            var s = (function () {
                                Blockly.events.disable();
                                const newBlock = thisBlock.workspace.new_block(blockId),
                                    thisBlockPos = thisBlock.get_relative_to_surface_xy();
                                return (
                                    newBlock.move_by(thisBlockPos),
                                    newBlock.init_svg(),
                                    newBlock.render(),
                                    Blockly.events.enable(),
                                    Blockly.events.is_enabled() &&
                                        Blockly.events.fire(
                                            CreateEvent({
                                                block: newBlock,
                                                source: "other",
                                            }),
                                        ),
                                    newBlock
                                );
                            })();
                            (s.select(), a.handle_block_start(n, s), (a.target_block = s), (u = !0));
                        } else a.cancel();
                    }),
                        (a.handle_up = function (t) {
                            (s(t), Blockly.events.set_group(i), (l = !0));
                        }));
                }
            };
        },
    });
}
