// 快速添加积木：Shift + 点击画板弹出搜索面板。
// - 匹配：中文标签、积木类型、拼音全拼（xuanzhuan）、拼音首字母（xz）
// - 结果里直接展示宿主生成的积木图片（与「积木可见性配置」同一套 block_type_to_image）

import { addStyle, getBlockDefine, getBlockly, log } from "../core/utils.js";
import { toPinyinVariants, toPinyinInitialVariants } from "../vendor/pinyin.js";
import { getBlockThumb } from "./block-images.js";
import { createBlock, getToolboxXmlMap } from "./block-factory.js";

const CLS = "cuel-bsearch";
const MAX_RESULTS = 40;
// 变量 / 自定义函数相关积木的候选类型（不同宿主命名不同，取第一个真实存在的）
const VAR_FIELDS = ["VAR", "valname"];
const VARIABLE_GET = ["variables_get", "data_variable"];
const VARIABLE_SET = ["variables_set", "data_setvariableto"];
const VARIABLE_CHANGE = ["change_variable", "data_changevariableby"];
const PROCEDURE_CALL = ["procedures_2_callnoreturn", "procedures_2_callreturn", "procedures_callnoreturn", "procedures_callreturn"];

const STYLE = `
.${CLS} {
    position: fixed;
    z-index: 10000;
    width: 300px;
    max-width: calc(100vw - 16px);
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    overflow: hidden;
    background: #ffffff;
    color: rgba(0, 0, 0, 0.88);
    border: 1px solid rgba(0, 0, 0, 0.08);
    border-radius: 12px;
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16), 0 1px 3px rgba(0, 0, 0, 0.08);
    font-family: inherit;
    font-size: 14px;
    line-height: 1.4;
    text-align: left;
    direction: ltr;
    animation: cuel-bsearch-in 120ms ease-out;
}
@keyframes cuel-bsearch-in {
    from { opacity: 0; transform: translateY(-4px) scale(0.98); }
    to { opacity: 1; transform: none; }
}
.${CLS} * {
    box-sizing: border-box;
}
.${CLS}__head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}
.${CLS}__icon {
    flex: none;
    width: 16px;
    height: 16px;
    color: rgba(0, 0, 0, 0.45);
}
.${CLS}__input {
    flex: 1;
    min-width: 0;
    padding: 0;
    border: 0;
    outline: 0;
    background: transparent;
    font: inherit;
    color: rgba(0, 0, 0, 0.88);
}
.${CLS}__input::placeholder {
    color: rgba(0, 0, 0, 0.4);
}
.${CLS}__count {
    flex: none;
    font-size: 12px;
    color: rgba(0, 0, 0, 0.45);
}
.${CLS}__list {
    max-height: 340px;
    padding: 4px;
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
}
.${CLS}__list::-webkit-scrollbar {
    width: 6px;
}
.${CLS}__list::-webkit-scrollbar-thumb {
    border-radius: 3px;
    background: rgba(0, 0, 0, 0.16);
}
.${CLS}__item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 8px;
    border-radius: 8px;
    cursor: pointer;
}
.${CLS}__item.is-active {
    background: rgba(123, 61, 177, 0.1);
    box-shadow: inset 0 0 0 1px rgba(123, 61, 177, 0.18);
}
.${CLS}__thumb {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 118px;
    height: 36px;
}
.${CLS}__thumb svg,
.${CLS}__thumb img {
    display: block;
    max-width: 118px;
    max-height: 36px;
    width: auto;
    height: auto;
    -webkit-user-drag: none;
}
.${CLS}__thumb svg.${CLS}__thumb--tall,
.${CLS}__thumb img.${CLS}__thumb--tall {
    width: 118px;
    height: 36px;
    max-width: 118px;
    max-height: 36px;
}
.${CLS}__thumb--empty {
    width: 36px;
    height: 10px;
    border-radius: 5px;
    background: rgba(0, 0, 0, 0.06);
}
.${CLS}__label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    color: inherit;
}
.${CLS}__label b {
    font-weight: 600;
    color: #7b3db1;
}
.${CLS}__foot {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 12px;
    border-top: 1px solid rgba(0, 0, 0, 0.06);
    font-size: 11px;
    color: rgba(0, 0, 0, 0.45);
}
.${CLS}__foot kbd {
    font: inherit;
    padding: 0 4px;
    border: 1px solid rgba(0, 0, 0, 0.08);
    border-radius: 4px;
    background: rgba(0, 0, 0, 0.04);
    color: rgba(0, 0, 0, 0.65);
}
.${CLS}__hint {
    padding: 22px 12px;
    text-align: center;
    color: rgba(0, 0, 0, 0.45);
}
.${CLS}__hint--inline {
    padding: 8px 8px 2px;
    margin-bottom: 2px;
    text-align: left;
    font-size: 12px;
    border-bottom: 1px dashed rgba(0, 0, 0, 0.06);
}
`;

let styleInjected = false;
/** 积木索引：entries 与构建时的积木数量一起缓存，宿主/扩展新增积木后自动重建 */
const indexCache = { entries: [], typeCount: -1, promise: null };
/** 当前打开的搜索面板 */
let active = null;

function ensureStyle() {
    if (styleInjected) return;
    addStyle(STYLE);
    styleInjected = true;
}

/** 归一化：小写，只保留汉字/字母/数字，便于「全拼 / 缩写 / 类型」统一比较 */
function normalize(text) {
    return String(text || "")
        .toLowerCase()
        .replace(/[^a-z0-9\u4e00-\u9fff]/g, "");
}

/** 把 %{BKY_KEY} 还原成宿主语言包里的文案 */
function resolveMsgText(Blockly, raw) {
    if (typeof raw !== "string") return "";
    return raw.replace(/%\{BKY_([A-Za-z0-9_]+)\}/g, (match, key) => (Blockly.Msg && Blockly.Msg[key]) || key);
}

/** 把 message0 里的 %{BKY_KEY} 与 %1 占位符还原成可读文本 */
function resolveLabel(Blockly, def, type) {
    let raw = def && typeof def.message0 === "string" ? def.message0 : "";
    if (!raw) return type;
    raw = resolveMsgText(Blockly, raw);
    raw = raw
        .replace(/%\d+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    return raw || type;
}


/** 从积木定义里提取下拉框选项的静态文案（动态选项是函数，跳过） */
function extractOptions(Blockly, def) {
    if (!def || typeof def !== "object") return [];
    const out = [];
    for (const key of Object.keys(def)) {
        if (!/^args\d+$/.test(key)) continue;
        const args = def[key];
        if (!Array.isArray(args)) continue;
        for (const arg of args) {
            if (!arg || arg.type !== "field_dropdown" || !Array.isArray(arg.options)) continue;
            for (const option of arg.options) {
                const raw = Array.isArray(option) ? option[0] : option && option.label;
                const text = resolveMsgText(Blockly, raw).trim();
                if (text) out.push(text);
            }
        }
    }
    return out;
}

/** 宿主里是否存在该积木类型 */
function hasBlockType(type) {
    return !!(type && window.Blockly && window.Blockly.Blocks && window.Blockly.Blocks[type]);
}

/** 从候选类型里取第一个真实存在的 */
function pickType(candidates) {
    return candidates.find(hasBlockType) || "";
}

/** 读字段文本：优先 get_text()，退化到 field.text */
function fieldText(field) {
    if (!field) return "";
    try {
        const text = typeof field.get_text === "function" ? field.get_text() : field.text;
        return typeof text === "string" ? text.trim() : "";
    } catch (e) {
        return "";
    }
}

/** 扫当前工作区，收集自定义变量名与函数名（不依赖宿主内部 store） */
function collectWorkspaceNames(workspace) {
    const variables = new Set();
    const procedures = new Set();
    // 1) 工作区变量模型：新建但还没拖块的变量也能拿到（Blockly 标准 API，Blink 用 snake_case）
    try {
        const map =
            (typeof workspace.get_variable_map === "function" && workspace.get_variable_map()) ||
            (typeof workspace.getVariableMap === "function" && workspace.getVariableMap());
        const list =
            (map && typeof map.get_all_variables === "function" && map.get_all_variables()) ||
            (map && typeof map.getAllVariables === "function" && map.getAllVariables()) ||
            [];
        list.forEach(variable => {
            const name = variable && variable.name;
            if (typeof name === "string" && name.trim()) variables.add(name.trim());
        });
    } catch (e) {}
    let blocks = [];
    try {
        blocks = (workspace && typeof workspace.get_all_blocks === "function" && workspace.get_all_blocks()) || [];
    } catch (e) {
        blocks = [];
    }
    for (const block of blocks) {
        if (!block) continue;
        const type = block.type || "";
        const inputs = block.inputList || [];
        for (const input of inputs) {
            const fields = (input && input.fieldRow) || [];
            for (const field of fields) {
                if (!field || !field.name) continue;
                const text = fieldText(field);
                if (!text) continue;
                if (VAR_FIELDS.includes(field.name)) variables.add(text);
                else if (field.name === "NAME" && type.startsWith("procedures_")) procedures.add(text);
            }
        }
    }
    return { variables: Array.from(variables), procedures: Array.from(procedures) };
}

/** 以某个名字生成「变量」相关积木条目（设置 / 读取 / 增加） */
export function buildVariableEntries(name) {
    const out = [];
    const fields = { VAR: name, valname: name };
    const getType = pickType(VARIABLE_GET);
    const setType = pickType(VARIABLE_SET);
    const changeType = pickType(VARIABLE_CHANGE);
    if (getType) out.push(createEntry(getType, name, { fields, kind: "variable" }));
    if (setType) out.push(createEntry(setType, `将 ${name} 设为 0`, { fields, kind: "variable" }));
    if (changeType) out.push(createEntry(changeType, `将 ${name} 增加 1`, { fields, kind: "variable" }));
    return out;
}

/** 以某个名字生成「自定义函数调用」条目 */
function buildProcedureEntries(name) {
    const type = pickType(PROCEDURE_CALL);
    return type ? [createEntry(type, name, { fields: { NAME: name }, kind: "procedure" })] : [];
}

/** 去掉重复条目（同类型 + 同文案，动态条目在前，所以优先生效） */
function dedupeEntries(entries) {
    const seen = new Set();
    const out = [];
    for (const entry of entries) {
        const key = `${entry.type}|${entry.norm}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(entry);
    }
    return out;
}

/** 面板打开时收集一次：当前作品里的变量名 / 函数名各生成一组快捷条目 */
function buildDynamicEntries(workspace) {
    const names = collectWorkspaceNames(workspace);
    const entries = [];
    names.variables.forEach(name => entries.push(...buildVariableEntries(name)));
    names.procedures.forEach(name => entries.push(...buildProcedureEntries(name)));
    return entries;
}

/**
 * 构建积木索引。getBlockDefine 会真的跑一遍积木的 init，一两千个积木累计耗时明显，
 * 所以分片构建、必要时让出主线程，并缓存结果（宿主/扩展新增积木后按数量变化重建）。
 */
function getIndex(Blockly) {
    const typeCount = Object.keys(Blockly.Blocks).length;
    if (indexCache.typeCount === typeCount) return Promise.resolve(indexCache.entries);
    if (indexCache.promise) return indexCache.promise;
    indexCache.promise = (async () => {
        // 只索引「工具箱里真的有 XML」的块：影子块（math_number / text / SHADOW…）、
        // 内部块、函数定义块都不会再混进列表
        const xmlMap = getToolboxXmlMap();
        let types = Object.keys(Blockly.Blocks);
        if (xmlMap) {
            const filtered = types.filter(type => Object.prototype.hasOwnProperty.call(xmlMap, type));
            if (filtered.length) types = filtered;
        }
        const entries = [];
        for (let i = 0; i < types.length; i++) {
            const type = types[i];
            let def = null;
            try {
                def = getBlockDefine(type);
            } catch (e) {
                def = null;
            }
            let label = resolveLabel(Blockly, def, type);
            if (!label) label = labelFromInstance(Blockly, type);
            const labelIsType = !label;
            if (!label) label = type;
            const entry = createEntry(type, label, {
                color: def && typeof def.colour === "string" ? def.colour : "",
                options: extractOptions(Blockly, def),
            });
            entry.labelIsType = labelIsType;
            entries.push(entry);
            if (i > 0 && i % 40 === 0) await new Promise(resolve => setTimeout(resolve, 0));
        }
        // 文案可靠的排前面（取不到文案的只能用类型名兜底）
        entries.sort((a, b) => (a.labelIsType === b.labelIsType ? 0 : a.labelIsType ? 1 : -1));
        log("积木索引完成", entries.length);
        indexCache.entries = entries;
        indexCache.typeCount = types.length;
        indexCache.promise = null;
        return entries;
    })();
    return indexCache.promise;
}

/**
 * 匹配打分：越小越靠前，-1 表示不匹配。
 * 顺序：标签完全相等 → 标签前缀 → 类型完全相等 → 类型包含 → 标签包含 → 拼音/缩写
 */
function rank(entry, query) {
    if (!query) return 0;
    const norm = entry.norm;
    if (norm === query) return 0;
    if (norm.startsWith(query)) return 1;
    if (entry.typeNorm === query) return 2;
    if (entry.typeNorm.includes(query)) return 3;
    if (norm.includes(query)) return 4;
    const options = entry.optionsNorm || [];
    if (options.includes(query)) return 5;
    if (options.some(option => option.startsWith(query))) return 6;
    if (options.some(option => option.includes(query))) return 7;
    const optionPinyin = entry.optionsPinyin || [];
    if (optionPinyin.includes(query)) return 8;
    if (optionPinyin.some(item => item.includes(query))) return 9;
    if (entry.pinyin.includes(query)) return 10;
    if (entry.initials.includes(query)) return 11;
    if (entry.pinyin.some(p => p.startsWith(query))) return 12;
    if (entry.initials.some(p => p.startsWith(query))) return 13;
    if (entry.pinyin.some(p => p.includes(query))) return 14;
    if (entry.initials.some(p => p.includes(query))) return 15;
    return -1;
}

/**
 * 构造一条积木索引（导出以便回归测试）。
 * @param {string} type 积木类型
 * @param {string} label 展示文案
 * @param {string} [color] 积木配色
 */
export function createEntry(type, label, meta = {}) {
    const options = Array.isArray(meta.options) ? meta.options : [];
    return {
        type,
        label,
        norm: normalize(label),
        typeNorm: normalize(type),
        pinyin: toPinyinVariants(label, 6),
        initials: toPinyinInitialVariants(label, 6),
        // 下拉框选项文案，参与匹配（如搜「隐藏」或「yincang」都能找到带该选项的积木）
        optionsNorm: options.map(normalize).filter(Boolean),
        optionsPinyin: options.reduce((all, option) => all.concat(toPinyinVariants(option, 6)), []),
        // 插入时要预设的字段值（变量名 / 函数名）
        fields: meta.fields || null,
        kind: meta.kind || "",
        color: meta.color || "",
    };
}

/** 搜索并排序（导出以便回归测试） */
export function searchEntries(entries, rawQuery, limit = MAX_RESULTS) {
    const query = normalize(rawQuery);
    // 空查询：按积木注册顺序原样展示（贴近积木盒顺序），不打乱成按长度排序
    if (!query) return entries.slice(0, limit).map(entry => ({ entry, score: 0 }));
    const hits = [];
    for (const entry of entries) {
        const score = rank(entry, query);
        if (score >= 0) hits.push({ entry, score });
    }
    hits.sort((a, b) => {
        if (a.score !== b.score) return a.score - b.score;
        if (!a.entry.labelIsType !== !b.entry.labelIsType) return a.entry.labelIsType ? 1 : -1;
        if (a.entry.label.length !== b.entry.label.length) return a.entry.label.length - b.entry.label.length;
        return a.entry.label.localeCompare(b.entry.label, "zh-Hans-CN");
    });
    return hits.slice(0, limit);
}

/** 屏幕坐标 → 画布坐标（与原有实现一致） */
function screenToWorkspace(workspace, screenX, screenY) {
    const svgRect = workspace.get_parent_svg().getBoundingClientRect();
    const scale = workspace.scale;
    return {
        x: (screenX - svgRect.left) / scale - workspace.scroll_xy[0],
        y: (screenY - svgRect.top) / scale - workspace.scroll_xy[1],
    };
}

function positionPanel(panel, x, y) {
    const pad = 8;
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    let left = Math.min(x, window.innerWidth - width - pad);
    let top = y + 6;
    if (top + height > window.innerHeight - pad) top = Math.max(pad, y - height - 6);
    panel.style.left = Math.max(pad, left) + "px";
    panel.style.top = Math.max(pad, top) + "px";
}

/** 关闭当前面板 */
export function closeBlockSearch() {
    if (!active) return;
    document.removeEventListener("mousedown", active.onDocumentDown, true);
    active.panel.remove();
    active = null;
}

/**
 * 打开搜索面板。
 * @param {*} workspace Blockly 主工作区
 * @param {number} clientX 触发点屏幕坐标
 * @param {number} clientY
 */
export async function openBlockSearch(workspace, clientX, clientY) {
    closeBlockSearch();
    ensureStyle();

    const panel = document.createElement("div");
    panel.className = CLS;
    panel.dataset.cuel = "block-search";

    const head = document.createElement("div");
    head.className = `${CLS}__head`;
    head.innerHTML = `
        <svg class="${CLS}__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <circle cx="11" cy="11" r="7"></circle><path d="M16.5 16.5L21 21"></path>
        </svg>`;
    const input = document.createElement("input");
    input.className = `${CLS}__input`;
    input.type = "text";
    input.spellcheck = false;
    input.autocomplete = "off";
    input.placeholder = "搜索积木 / 拼音 / 缩写";
    const count = document.createElement("span");
    count.className = `${CLS}__count`;
    head.append(input, count);

    const list = document.createElement("div");
    list.className = `${CLS}__list`;

    const foot = document.createElement("div");
    foot.className = `${CLS}__foot`;
    foot.innerHTML = "<kbd>↑</kbd><kbd>↓</kbd> 选择 <kbd>Enter</kbd> 插入 <kbd>Esc</kbd> 关闭";

    panel.append(head, list, foot);
    document.body.appendChild(panel);

    const state = {
        workspace,
        panel,
        list,
        input,
        count,
        hits: [],
        cursor: 0,
        query: "",
        origin: { x: clientX, y: clientY },
        onDocumentDown: null,
    };
    active = state;

    const hint = document.createElement("div");
    hint.className = `${CLS}__hint`;
    hint.textContent = "正在索引积木…";
    list.appendChild(hint);
    positionPanel(panel, clientX, clientY);
    input.focus({ preventScroll: true });

    // 点面板外关闭
    state.onDocumentDown = event => {
        if (!panel.contains(event.target)) closeBlockSearch();
    };
    document.addEventListener("mousedown", state.onDocumentDown, true);

    panel.addEventListener("keydown", event => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!state.hits.length) return;
            const delta = event.key === "ArrowDown" ? 1 : -1;
            setCursor(state, (state.cursor + delta + state.hits.length) % state.hits.length);
        } else if (event.key === "Enter") {
            event.preventDefault();
            insertBlock(state, state.hits[state.cursor]?.entry);
        } else if (event.key === "Escape") {
            event.preventDefault();
            closeBlockSearch();
        }
    });

    let scrollScheduled = false;
    list.addEventListener("scroll", () => {
        if (scrollScheduled) return;
        scrollScheduled = true;
        requestAnimationFrame(() => {
            scrollScheduled = false;
            loadVisibleImages(state);
        });
    });

    let composing = false;
    input.addEventListener("compositionstart", () => (composing = true));
    input.addEventListener("compositionend", () => {
        composing = false;
        render();
    });
    input.addEventListener("input", () => {
        if (composing) return; // 输入法拼写中不刷新，避免打断
        render();
    });

    const Blockly = await getBlockly();
    const entries = await getIndex(Blockly);
    if (active !== state) return; // 等待期间已被关闭
    // 动态条目（带变量名/函数名、带字段值）优先，避免和静态索引里的同名块重复
    state.entries = dedupeEntries(buildDynamicEntries(workspace).concat(entries));
    render();
    positionPanel(panel, clientX, clientY);

    function render() {
        const raw = input.value || "";
        if (!state.entries) return; // 索引未就绪时保持「正在索引积木…」
        state.query = normalize(raw);
        state.hits = searchEntries(state.entries || [], raw);
        state.fallbackName = "";
        if (!state.hits.length && raw.trim()) {
            // 没有任何匹配：把输入当作脚本变量名，给出变量相关积木
            const fallback = buildVariableEntries(raw.trim());
            if (fallback.length) {
                state.hits = fallback.map(entry => ({ entry, score: 0 }));
                state.fallbackName = raw.trim();
            }
        }
        state.cursor = 0;
        state.rows = [];
        count.textContent = state.hits.length ? (state.hits.length >= MAX_RESULTS ? `${MAX_RESULTS}+` : String(state.hits.length)) : "";
        list.textContent = "";

        if (!state.hits.length) {
            const empty = document.createElement("div");
            empty.className = `${CLS}__hint`;
            empty.textContent = raw ? "没有匹配的积木" : "没有可用的积木";
            list.appendChild(empty);
        } else {
            if (state.fallbackName) {
                const tip = document.createElement("div");
                tip.className = `${CLS}__hint ${CLS}__hint--inline`;
                tip.textContent = `没有匹配的积木，把「${state.fallbackName}」当作变量名`;
                list.appendChild(tip);
            }
            state.hits.forEach((hit, i) => {
                const row = createItem(state, hit.entry, i);
                list.appendChild(row.item);
                state.rows.push(row);
            });
            loadVisibleImages(state);
            setCursor(state, 0);
        }
        state.list.scrollTop = 0;
    }

    render();
}

/** 渲染一条结果 */
function createItem(state, entry, i) {
    const item = document.createElement("div");
    item.className = `${CLS}__item`;
    item.dataset.type = entry.type;
    item.dataset.index = String(i);

    const thumb = document.createElement("span");
    thumb.className = `${CLS}__thumb`;
    const placeholder = document.createElement("span");
    placeholder.className = `${CLS}__thumb--empty`;
    // 图片生成中先用积木配色铺一个淡色占位条
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(entry.color)) placeholder.style.background = `${entry.color}33`;
    thumb.appendChild(placeholder);

    const label = document.createElement("span");
    label.className = `${CLS}__label`;
    appendHighlighted(label, entry.label, state.query);

    item.append(thumb, label);
    item.addEventListener("mouseenter", () => setCursor(state, i));
    // mousedown 阻止默认行为，避免输入框失焦导致面板关闭
    item.addEventListener("mousedown", event => {
        event.preventDefault();
        insertBlock(state, entry);
    });
    return { item, entry, thumb, loaded: false };
}

/** 标签里命中查询串的部分加粗高亮（拼音命中时不高亮，避免误导） */
function appendHighlighted(container, label, query) {
    if (!query) {
        container.textContent = label;
        return;
    }
    const lower = label.toLowerCase();
    const at = lower.indexOf(query);
    if (at < 0) {
        container.textContent = label;
        return;
    }
    container.append(document.createTextNode(label.slice(0, at)));
    const mark = document.createElement("b");
    mark.textContent = label.slice(at, at + query.length);
    container.append(mark, document.createTextNode(label.slice(at + query.length)));
}

/** 设置高亮项 */
function setCursor(state, index) {
    state.cursor = index;
    const items = state.list.querySelectorAll(`.${CLS}__item`);
    items.forEach((item, i) => item.classList.toggle("is-active", i === index));
    const node = items[index];
    if (!node) return;
    const listBox = state.list;
    const nodeRect = node.getBoundingClientRect();
    const boxRect = listBox.getBoundingClientRect();
    if (nodeRect.top < boxRect.top) listBox.scrollTop -= boxRect.top - nodeRect.top;
    else if (nodeRect.bottom > boxRect.bottom) listBox.scrollTop += nodeRect.bottom - boxRect.bottom;
}

/** 按需加载缩略图：只为滚动到视野内的行生成，避免一次性建几十个积木 */
function loadVisibleImages(state) {
    if (!state.rows || !state.rows.length) return;
    const box = state.list.getBoundingClientRect();
    for (const row of state.rows) {
        if (row.loaded) continue;
        const rect = row.item.getBoundingClientRect();
        if (rect.bottom < box.top - 40 || rect.top > box.bottom + 40) continue;
        row.loaded = true;
        const thumb = row.thumb;
        getBlockThumb(state.workspace, row.entry.type, row.entry.fields).then(media => {
            if (!media || !thumb.isConnected) return;
            let node = null;
            if (media.svg) {
                node = media.svg;
            } else if (media.data_url) {
                node = document.createElement("img");
                node.src = media.data_url;
                node.alt = "";
                node.draggable = false;
            }
            if (!node) return;
            if (media.tall) node.classList.add(`${CLS}__thumb--tall`);
            thumb.textContent = "";
            thumb.appendChild(node);
        });
    }
}

/** 插入积木并关闭面板 */
function insertBlock(state, entry) {
    if (!entry) return;
    const { workspace, origin } = state;
    closeBlockSearch();
    try {
        const pos = screenToWorkspace(workspace, origin.x, origin.y);
        const block = createBlock(workspace, entry.type, entry.fields);
        if (!block) return;
        if (typeof block.move_by === "function") block.move_by([pos.x, pos.y]);
        if (typeof block.render === "function") block.render();
        log("快速添加积木", entry.type, entry.fields || "");
    } catch (e) {
        log("插入积木失败", entry.type, e);
    }
}
