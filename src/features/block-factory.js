// 按宿主工具箱 XML 建块。
//
// `workspace.new_block(type)` 只建一个光块：输入槽是空的，也没有 shadow 子块
// （宿主的 block_type_to_image 就是因为走工具箱 XML，图片里才带输入槽）。
// 宿主的 toolbox 缓存就挂在 `get_all_blocks_xml()` 上（模块已随编辑器启动执行过，
// 只读扫描 webpackReq.c 就能拿到，不需要实例化任何工厂）。

import { error, log } from "../core/utils.js";
import { webpackReq } from "../core/store.js";
import { scanCachedModules } from "../core/probe.js";

let xmlMap;
let resolved = false;

/** 宿主 toolbox 的 type -> XML 映射；拿不到返回 null */
export function getToolboxXmlMap() {
    if (resolved) return xmlMap;
    resolved = true;
    // 1) Blink.blocks_xml：宿主内置块的 type -> 带 shadow 的 <block> XML（工具箱的数据源）
    const candidates = [window.Blink && window.Blink.blocks_xml, window.Blockly && window.Blockly.blocks_xml];
    for (const candidate of candidates) {
        try {
            if (candidate && typeof candidate === "object" && Object.keys(candidate).length) {
                xmlMap = candidate;
                log("积木 XML 来源：blocks_xml，共", Object.keys(candidate).length, "个");
                return xmlMap;
            }
        } catch (e) {}
    }
    // 2) 少数版本把整份缓存挂在 get_all_blocks_xml() 上（模块可能是压缩后的短名，只能按源码标记找）
    const pick = exportsValue =>
        exportsValue && typeof exportsValue.get_all_blocks_xml === "function" ? exportsValue : undefined;
    const mod = webpackReq ? scanCachedModules(webpackReq, pick) : undefined;
    if (!mod) {
        log("没找到宿主的积木 XML（blocks_xml / get_all_blocks_xml），建块将退回无输入槽的 new_block");
        return null;
    }
    try {
        xmlMap = mod.get_all_blocks_xml() || null;
    } catch (e) {
        error("读取宿主工具箱 XML 失败", e);
        xmlMap = null;
    }
    return xmlMap;
}

/** 某个积木类型的工具箱 XML（带默认输入槽 / shadow） */
export function xmlForBlock(type) {
    const map = getToolboxXmlMap();
    const xml = map && map[type];
    return typeof xml === "string" && xml ? xml : null;
}

/** 把建出来的块上的字段改成指定值（变量名 / 函数名等） */
function applyFields(block, fields) {
    if (!fields) return;
    const rows = [];
    (block.inputList || []).forEach(input => (input.fieldRow || []).forEach(field => rows.push(field)));
    for (const name of Object.keys(fields)) {
        const value = fields[name];
        if (value === undefined || value === null) continue;
        const field = rows.find(item => item && item.name === name) || (block.get_field && block.get_field(name));
        if (!field) continue;
        try {
            if (typeof field.set_value === "function") field.set_value(value);
            else if (typeof field.setValue === "function") field.setValue(value);
        } catch (e) {
            log("设置积木字段失败", name, value, e);
        }
    }
}

/**
 * 在工作区创建一个积木：优先用工具箱 XML（带输入槽 / shadow），失败退回 new_block。
 * @param {*} workspace Blockly 主工作区
 * @param {string} type 积木类型
 * @param {Object} [fields] 需要预设的字段值，如 { VAR: "分数", NAME: "我的函数" }
 * @returns {*} 块对象；失败返回 null
 */
export function createBlock(workspace, type, fields) {
    const Blockly = window.Blockly;
    const xmlApi = Blockly && Blockly.xml;
    let block = null;

    const xml = xmlForBlock(type);
    if (xml && xmlApi) {
        const textToDom = xmlApi.text_to_dom || xmlApi.textToDom;
        const domToBlock = xmlApi.dom_to_block || xmlApi.domToBlock;
        if (typeof textToDom === "function" && typeof domToBlock === "function") {
            try {
                // 必须把 this 绑到 Blockly：宿主的 dom_to_block 内部用 this.events.disable()，
                // 裸调用（或经 knpro 的 dtb.apply(this, …) 包装）会让 this 变成 undefined。
                const node = textToDom.call(Blockly, xml);
                block = domToBlock.call(Blockly, node, workspace);
            } catch (e) {
                log("按工具箱 XML 建块失败，退回 new_block", type, e);
                block = null;
            }
        }
    }

    if (!block && workspace && typeof workspace.new_block === "function") {
        try {
            block = workspace.new_block(type);
        } catch (e) {
            error("创建积木失败", type, e);
            return null;
        }
    }
    if (!block) return null;

    // new_block 出来的块，svg_group 可能已经建好但还挂在离屏容器里（parentNode 非空、不在文档里）。
    // 这种情况不调用 init_svg，块就永远不显示 —— 用户看到的「加了块但画布没东西，切角色才出现」就是它。
    let mounted = false;
    try {
        const group = block.svg_group;
        mounted = !!(group && group.isConnected);
    } catch (e) {
        mounted = false;
    }
    if (!mounted && typeof block.init_svg === "function") {
        try {
            block.init_svg();
        } catch (e) {
            log("init_svg 失败", type, e);
        }
    }
    if (typeof block.render === "function") {
        try {
            block.render();
        } catch (e) {}
    }
    applyFields(block, fields);
    return block;
}
