// 积木盒与解释器注册。

import { waitHook } from "./wait.js";

/**
 * 追加新的积木盒
 * @param {string} name
 * @param {string} icon 图标symbol的id
 * @param {string} color 颜色
 * @param {string[]} blocks 积木XML文本列表
 * @param {boolean} selectedColor 选中时颜色，默认为白
 */
export function regToolbox(name, icon, color, blocks, selectedColor = "white") {
    function addStyle(style) {
        const styleElement = document.getElementById("toolbox-style");
        if (!styleElement) {
            const styleElement = document.createElement("style");
            styleElement.id = "toolbox-style";
            styleElement.textContent = style;
            document.head.appendChild(styleElement);
        } else styleElement.textContent += style;
    }
    const toolboxObject = {
        color,
        name: "toolbox-" + name,
        icon: { font_id: icon },
        blocks: blocks.flat(1).map(block => str2xml(block)),
    };
    setTimeout(() => {
        const toolbox = Blockly.mainWorkspace.get_toolbox();
        toolbox.add(toolbox.new_node(toolboxObject));
        addStyle(`#toolbox-${name}.blocklyTreeSelected>div>svg { fill: ${selectedColor};}#toolbox-${name}{box-shadow: 4px 0px 0px ${color}}`);
    }, 1000);
}
export const str2xml = function (str) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(str, "text/xml");
    return doc.firstChild;
};
/**
 * 注册新的解释器
 * @param {string} name 积木ID
 * @param {function} func 解释器
 * @param {string} error_msg 出错提示
 */
export async function regDomainFunction(name, func, error_msg = "") {
    const registry = window.get_run_mgr().registry;
    registry.domain_function[name] = func;
    registry.domain_function_list.push(func);
    registry.domain_function_index[name] = registry.domain_function_types.push(name) - 1;
    const i18n = (await waitHook("MsgZhCN")).ZH_CN;
    if (error_msg) i18n["domain_function_error/" + name] = error_msg;
}
/**
 * 重写解释器
 * @param {string} name 积木ID
 * @param {function} func 解释器
 */
export function rewriteDomainFunction(name, func) {
    const registry = window.get_run_mgr().registry;
    registry.domain_function[name] = func;
    const index = registry.domain_function_index[name];
    registry.domain_function_list[index] = func;
}
