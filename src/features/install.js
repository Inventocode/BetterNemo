import { SCRIPT_NAME, env, ENV } from "../core/env.js";
import { exts, extBlockFunc, kn, heart } from "../core/store.js";
import { log, error, isPlayer, textToXml, textToHtml, darkenColor, getBlockly } from "../core/utils.js";
import { injectStyle, kitten3CategoryStyle } from "../ui/styles.js";
import { knNewToast } from "../ui/toast.js";
import { adapter } from "../adapters/index.js";
import { reloadToolbox } from "./toolbox.js";
import { registerExtBlockText, unregisterExtBlockText } from "./kn/block-text.js";
import { registerExtensionStatements, unregisterExtensionStatements } from "./compiler.js";
import { isTurboWarpSource, translateTurboWarp } from "./turbowarp.js";

    // ==================== 扩展安装 ====================
    /**
     * 为扩展提供的工具函数集
     */
    const utils = {
        isPlayer,
        getEnv: () => env,
        /**
         * 注册程序启动时的回调
         * @param {Function} callback - 回调函数
         * @returns {Function} 取消注册的函数
         */
        onStart: callback => {
            const readStatus = () => {
                const data = heart.runtime_data;
                if (!data) return undefined;
                if (typeof data.is_running === "function") return data.is_running();
                if (typeof data.run_status === "number") return data.run_status === 0;
                if (typeof data.run_status === "boolean") return data.run_status;
                if (typeof data.running === "boolean") return data.running;
                return undefined;
            };
            let lastValue = readStatus();
            const timer = setInterval(() => {
                const current = readStatus();
                if (current === true && lastValue !== true) {
                    callback(current);
                }
                lastValue = current;
            }, 100);
            return () => clearInterval(timer);
        },

        /**
         * 注册程序停止时的回调
         * @param {Function} callback - 回调函数
         * @returns {Function} 取消注册的函数
         */
        onStop: callback => {
            const readStatus = () => {
                const data = heart.runtime_data;
                if (!data) return undefined;
                if (typeof data.is_running === "function") return data.is_running();
                if (typeof data.run_status === "number") return data.run_status === 0;
                if (typeof data.run_status === "boolean") return data.run_status;
                if (typeof data.running === "boolean") return data.running;
                return undefined;
            };
            let lastValue = readStatus();
            const timer = setInterval(() => {
                const current = readStatus();
                if (current === false && lastValue === true) {
                    callback(current);
                }
                lastValue = current;
            }, 100);
            return () => clearInterval(timer);
        },
    };
    let i = 1;
    /**
     * 安装自定义扩展
     * 解析扩展代码，注册 blocks，更新工具箱
     * @param {string} extCode - 扩展代码字符串（CommonJS 格式）
     */
    async function installExt(extCode, rewrite = true, fileName = `TMP_${i}`) {
        try {
            // 准备 exports 对象
            const exports = { extension: {} };

            // 为当前扩展创建独立的 utils 副本，避免修改源对象
            const extUtils = Object.create(utils);
            extUtils.emitEvent = (eventId, params) => {
                const runtimeManager = heart.runtime_manager || heart.get_runtime_manager?.();
                runtimeManager?.send_action?.({
                    id: "ext_" + ext.type + "_" + eventId,
                    namespace: "",
                    parameters: params,
                });
            };
            let ext;
            if (isTurboWarpSource(extCode)) {
                // TurboWarp 扩展：翻译层产出与 exports.extension 同构的描述对象
                ext = await translateTurboWarp(extCode, { fileName });
            } else {
                new Function(
                    "require",
                    "exports",
                    `${extCode}\
//# sourceURL=${SCRIPT_NAME}/${fileName}.cue.js`,
                )(module => {
                    switch (module) {
                        case "utils":
                            return extUtils;
                    }
                }, exports);
                ext = exports.extension;
            }
            i++;
            if (exts[ext.type]) {
                if (!rewrite) return;
                if (!confirm(`${ext.title}(${ext.type})已存在，是否覆盖？`)) return;
            }

            ext._sourceCode = extCode;
            if (!ext.icon) ext.icon = "";
            if (typeof ext.icon === "string")
                ext.icon = {
                    normal: ext.icon,
                    selected: ext.icon,
                };
            // 网页播放器没有积木编辑区（K4 播放器甚至不加载 Blockly），
            // 只登记运行时需要的 block/event 定义并注册 domain function。
            const hasBlockEditor = adapter.hasBlockEditor();
            const Blockly = hasBlockEditor ? await getBlockly() : null;
            /**
             * 将十六进制颜色转换为 Blockly 主题颜色 ID
             * @param {string} color - 十六进制颜色值（如 #FF0000）
             * @returns {string} Blockly 颜色引用字符串
             */
            function customHexColor(color) {
                if (!Blockly) return color;
                const colorId = "EXT_" + color.replace("#", "");
                Blockly.theme.block_color[colorId] = {
                    fill: color,
                    border: darkenColor(color),
                    layer: darkenColor(color),
                };
                return `%{BKY_${colorId}}`;
            }
            /**
             * 定义事件参数块（用于事件块的输入插槽）
             * @param {string} blockId - 块类型 ID
             * @param {string} text - 显示的文本
             * @param {string} color - 颜色
             */
            function defineEventParamClone(blockId, text, color) {
                if (!Blockly) return;
                Blockly.Blocks["__clone__" + blockId] = {
                    init: function () {
                        const __IS_PC__ = env !== ENV.BN;
                        let thisBlock = this;

                        // 创建虚拟输入并附加文本标签
                        this.append_dummy_input().append_field(text);
                        this.set_output(true);
                        this.set_inputs_inline(true);
                        this.set_colour(color, darkenColor(color));
                        // 自定义鼠标按下事件处理（实现拖拽创建新块）
                        this.on_mouse_down = function (event) {
                            let eventGroup = Blockly.events.get_group();
                            if ((Blockly.events.set_group(eventGroup || !0), __IS_PC__ && 0 !== event.button)) return (event.preventDefault(), void event.stopPropagation());

                            let gesture = thisBlock.workspace.get_gesture(event);
                            log("on_mouse_down", event, gesture);
                            if (gesture) {
                                let o = gesture.handle_move.bind(gesture),
                                    s = gesture.handle_up.bind(gesture),
                                    aaaa = 0,
                                    u = !1;
                                gesture.handle_move = function (i) {
                                    if (u) o(i);
                                    else if (aaaa < 10) aaaa++;
                                    else if (((gesture.is_dragging_block = !0), true)) {
                                        // 创建新块并替换当前块
                                        let s = (function () {
                                            Blockly.events.disable();
                                            const newBlock = thisBlock.workspace.new_block(blockId),
                                                thisBlockPos = thisBlock.get_relative_to_surface_xy();
                                            return (newBlock.move_by(thisBlockPos), newBlock.init_svg(), newBlock.render(), Blockly.events.enable(), Blockly.events.is_enabled(), newBlock);
                                        })();
                                        s.select();
                                        gesture.handle_block_start(event, s);
                                        gesture.target_block = s;
                                        u = !0;
                                    } else gesture.cancel();
                                };
                                gesture.handle_up = function (t) {
                                    s(t);
                                    Blockly.events.set_group(eventGroup);
                                };
                            }
                        };
                    },
                };
            }
            // 处理 [方法] blocks：转换为 Blockly 格式并设置默认属性
            ext._blocks = ext.methods.map(method => {
                const block = { ...method, type: "ext_" + ext.type + "_" + method.type };

                // 继承扩展的颜色
                if (!block.color) block.color = ext.color;
                block.colour = block.color;

                // 设置默认的连接属性（如果没有指定 output）
                if (typeof block.output === "undefined") {
                    if (typeof block.previousStatement === "undefined") block.previousStatement = true;
                    if (typeof block.nextStatement === "undefined") block.nextStatement = true;
                    if (typeof block.inputsInline === "undefined") block.inputsInline = true;
                }

                // 非 kitten 编辑器需要使用主题颜色
                if (env !== ENV.KITTEN3) block.colour = customHexColor(block.colour);
                // 兼容kn下拉框
                // if (env === ENV.KN)
                //     for (let i = 0; block[`args${i}`]; i++) {
                //         for (const arg of block[`args${i}`]) {
                //             if (arg?.type === 'field_dropdown') {
                //                 arg.type = 'field_neko_dropdown';
                //                 arg.options = { menu_generator_advanced: arg.options };
                //             }
                //         }
                //     }
                // 兼容k4下拉框
                // if (env === ENV.KITTEN4)
                //     for (let i = 0; block[`args${i}`]; i++) {
                //         for (const arg of block[`args${i}`]) {
                //             if (arg?.type === 'field_dropdown' && typeof arg?.options === 'function') {
                //                 arg.type = 'field_dropdown_advanced';
                //                 arg.advanced_options = arg.options;
                //                 arg.options = undefined;
                //             }
                //         }
                //     }

                return block;
            });
            // 处理 [事件] blocks
            ext.events.forEach(event => {
                event.color = event.color || "#608FEE";
                let messageIndex = 2;
                const block = {
                    type: "ext_" + ext.type + "_" + event.type,
                    message0: "%1" + event.text,
                    args0: [{ type: "field_icon", is_head: true, src: event.icon, width: 38, height: 38, alt: "*" }],
                    nextStatement: true,
                    inputsInline: true,
                    colour: event.color,
                };
                if (env !== ENV.KITTEN3) block.colour = customHexColor(block.colour);
                // 处理事件参数
                if (event.params)
                    event.params.forEach(param => {
                        // 添加到事件积木中
                        block.message0 += `%${messageIndex}`;
                        messageIndex++;
                        block.args0.push({
                            type: "input_value",
                            name: param.text,
                            check: "undefined",
                        });
                        const paramBlockType = `ext_${ext.type}_${event.type}__event_param__${param.type}`;
                        // 定义事件参数
                        ext._blocks.push({
                            type: paramBlockType,
                            message0: param.text,
                            args0: [],
                            inputsInline: true,
                            colour: env !== ENV.KITTEN3 ? customHexColor(event.color) : event.color,
                            output: param.check,
                        });
                        // 定义clone事件参数
                        defineEventParamClone(paramBlockType, param.text, event.color);
                    });
                ext._blocks.push(block);
            });
            // 批量定义所有 blocks
            if (Blockly)
                ext._blocks.forEach(block => {
                    Blockly.Blocks[block.type] = {
                        init: function () {
                            this.jsonInit(block);
                            // this.colour_ = block.color;
                        },
                    };
                });
            // 通知宿主侧积木目录（KN Next 的 blocks.get 校验需要认识扩展积木类型）
            adapter.registerHostBlocks(ext);
            /**
             * 生成参数值的 XML 片段
             * 根据参数类型自动生成对应的 shadow block
             * @param {string} name - 参数名称
             * @param {any} value - 默认值
             * @param {string|string[]} check - 类型检查（Number/String 等）
             * @returns {string} XML 字符串
             */
            function generateValueXml(name, value, check) {
                if (!Array.isArray(check)) check = [check];

                if (check[0] === "Array" && check.length === 1) return `<value name="${name}"><shadow type="pure_list_get"/></value>`;
                if (check[0] === "Boolean" && check.length === 1 && value !== undefined) return `<value name="${name}"><shadow type="logic_boolean"><field name="BOOL">${value ? "true" : "false"}</field></shadow></value>`;
                if (check[0] === "Boolean" && check.length === 1 && value === undefined) return `<value name="${name}"><empty type="logic_empty"><field name="BOOL"></field></empty></value>`;
                if (check[0] === "Number" && check.length === 1) return `<value name="${name}"><shadow type="math_number"><field name="NUM">${value || 0}</field></shadow></value>`;
                if (check.includes("String")) return `<value name="${name}"><shadow type="text" visible="visible"><field name="TEXT">${value || ""}</field></shadow></value>`;
                return "";
            }
            /**
             * 为单个 block 生成完整的 toolbox XML
             * 支持多 messages（args0, args1, args2...）和自动参数填充
             * @param {string} blockType - Block 类型
             * @param {number} gap - 间隔距离（可选）
             * @returns {string} XML 字符串
             */
            function generateBlockXml(blockType, gap) {
                const blockDef = ext._blocks.find(b => b.type === blockType);
                if (!blockDef) {
                    error(`未找到block定义: ${blockType}`);
                    return `<block type="${blockType}"${gap ? ` gap="${gap}"` : ""}></block>`;
                }

                let valuesXml = "";

                // 遍历所有 args（支持 args0, args1, args2...）
                for (let i = 0; blockDef[`args${i}`]; i++) {
                    if (Array.isArray(blockDef[`args${i}`])) {
                        blockDef[`args${i}`].forEach((arg, index) => {
                            switch (arg.type) {
                                case "input_value":
                                    valuesXml += generateValueXml(arg.name, arg.value, arg.check || "String");
                                    break;
                                case "field_dropdown":
                                    valuesXml += `<field name="${arg.name}">${arg.value}</field>`;
                                    break;
                            }
                        });
                    }
                }

                return `<block type="${blockType}"${gap ? ` gap="${gap}"` : ""}>${valuesXml}</block>`;
            }
            // KN扩展标题&删除按钮
            if (env === ENV.KN && Blockly?.mainWorkspace) {
                function createSvg(name, attrs) {
                    let d = "xlink:";
                    void 0 === attrs && (attrs = {});
                    let svg = document.createElementNS("http://www.w3.org/2000/svg", name);
                    for (let attr in attrs)
                        if (0 === attr.indexOf(d)) {
                            let s = attr.slice(d.length);
                            svg.setAttributeNS("http://www.w3.org/1999/xlink", s, attrs[attr]);
                        } else svg.setAttribute(attr, attrs[attr]);
                    return svg;
                }
                Blockly.mainWorkspace.register_flyout_button(ext.type, function () {
                    let btn = createSvg("foreignObject", { height: "64px", width: "calc(100% - 30px)" });
                    btn.appendChild(
                        textToHtml(`
                    <div id="${ext.type}" class="TitleButton_titleWrapper__sCPDn">
                        <div class="TitleButton_title__wIGFc">
                            <span>${ext.title}</span>
                            <span class="cuel-ext-title__sep">·</span>
                            <span class="cuel-ext-title__type">${ext.type}</span>
                        </div>
                    </div>
                `),
                    );
                    return {
                        svg_group: btn,
                        update_callback: function (btn) {
                            return undefined;
                        },
                    };
                });
                Blockly.mainWorkspace.register_flyout_button(ext.type + "_remove_button", function () {
                    let btn = createSvg("foreignObject", { height: "24px", width: "24px" });
                    btn.appendChild(
                        textToHtml(`
                    <div class="HardwareRemoveButton_button__isJ0s">
                        <i class="IconFont_wrapper__FPeRA">
                            <svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false">
                                <use xlink:href="#ic_trash"></use>
                            </svg>
                        </i>
                    </div>
                `),
                    );
                    btn.addEventListener("click", function () {
                        Blockly.mainWorkspace.toolbox_.clear_selection();
                        exts[ext.type] = undefined;
                        unregisterExtBlockText(ext.type);
                        unregisterExtensionStatements(ext.type);
                        reloadToolbox();
                        knNewToast(`已卸载「${ext.title}」(${ext.type})`, "icn_success", 5000);
                    });
                    return {
                        svg_group: btn,
                        update_callback: function (btn) {
                            return undefined;
                        },
                    };
                });
            }
            // 生成工具箱 XML 列表（仅编辑器需要；播放器没有工具箱）
            // KN Next（knn）的 Blink 没有旧 KN 的 flyout 标题/删除按钮实现，只放积木与标签。
            const keepKnButtons = hasBlockEditor && env !== ENV.KNN;
            ext._toolboxXmls = hasBlockEditor
                ? [
                      ...(keepKnButtons
                          ? [
                                textToXml(`<button type="${ext.type}" callbackkey="${ext.type}" position="fixed" top="0" height="64px" width="calc(100% - 30px)">`),
                                textToXml(`<button type="blank_title" callbackkey="blank_title" height="40px" width="100%"/>`),
                                textToXml(`<button type="${ext.type}_remove_button" callbackkey="flyout_remove_button" position="fixed" height="24px" width="24px" top="20" right="8"/>`),
                            ]
                          : []),
                      ...ext.toolbox
                          .map(item => {
                              switch (item.type) {
                                  case "xml":
                                      // 自定义XML
                                      return item.text;
                                  case "method":
                                      // 方法块：使用 generateBlockXml 生成带参数的 XML
                                      return generateBlockXml("ext_" + ext.type + "_" + item.block, item.gap);
                                  case "event":
                                      // 事件块：生成带有参数占位符的 XML
                                      // 事件可以没有参数（纯帽子积木），此时工具箱里就是个不带 value 的块
                                      const params = ext.events.find(e => e.type === item.block)?.params || [];
                                      return `<block type="${"ext_" + ext.type + "_" + item.block}">${params.map(({ text, type }) => `<value name="${text}"><block type="__clone__ext_${ext.type}_${item.block}__event_param__${type}"></block></value>`).join("")}</block>`;
                                  case "label":
                                      return `<label type="flyout_line" width="234" height="17" text="${item.text}" web-class="${SCRIPT_NAME}_extLabel"/>`;
                                  default:
                                      return `<label type="flyout_line" width="234" height="17" text="未知类型工具箱项：${item.type}" web-class="${SCRIPT_NAME}_extLabel"/>`;
                              }
                          })
                          .map(textToXml),
                  ]
                : [];
            // 添加K3自定义样式（图标、颜色等）：TW 扩展按约定不使用图标，只显示分类文字
            if (hasBlockEditor && env === ENV.KITTEN3 && !ext._turbowarp) injectStyle(kitten3CategoryStyle(ext));
            // 保存扩展类型
            exts[ext.type] = ext;
            // 登记语句槽名称（编译期把 input_statement 子积木编译成 params[名称]() 回调）
            registerExtensionStatements(ext);
            // 等待 heart / registry 初始化完成（播放器早期可能尚未就绪）
            while (!heart?.registry?.domain_function) await new Promise(resolve => requestAnimationFrame(resolve));
            /**
             * 注册 domain function 到 heart registry
             * 使 block 能够在运行时被调用
             * @param {string} name - 函数名称（通常是 block type）
             * @param {Function} func - 执行函数
             */
            function regDomainFunction(name, func) {
                adapter.registerDomainFunction(heart, name, func);
            }
            // 注册所有 blocks 的 domain function
            ext._blocks.forEach(block => {
                /**
                 * 积木解释器
                 * @param {Record<any,any>} params 积木传参
                 * @param {string} interpreterId 解释器ID
                 * @param {string} entityId 实体ID
                 * @param {{runtime_manager: any,add_user_procedure_call_to_stack: any,get_action_parameter: any,create_domain_function_error: any} utils 工具函数
                 * @param {string} blockId 积木ID
                 * @param {{proc_id: string,proc_call_bid: string,proc_parameters: Record<any, any>}} currentFrame 当前帧对象
                 */
                const func = function (params, interpreterId, entityId, utils, blockId, currentFrame) {
                    function console_(type, msgs) {
                        if (env === ENV.KN)
                            kn.ErrorCollector.addError({
                                id: blockId,
                                visible: true,
                                color: "",
                                entityId: entityId,
                                entityName: "",
                                entityUlr: "",
                                screenId: "",
                                screenName: "",
                                currentFrame: currentFrame,
                                blinkErrorTitle: block.type,
                                type: type === "warn" ? "warning" : type,
                                blinkErrorText: msgs.join(" "),
                                description: msgs.join(" "),
                            });
                        
                        console[type](...msgs);
                    }
                    try {
                        const utils = {
                            ...extUtils,
                            interpreterId,
                            entityId,
                            blockId,
                            currentFrame,
                            console: {
                                log: (...msgs) => {
                                    console_("log", msgs);
                                },
                                warn: (...msgs) => {
                                    console_("warn", msgs);
                                },
                                error: (...msgs) => {
                                    console_("error", msgs);
                                },
                            },
                            actor: (() => adapter.getStageTarget(entityId))(),
                        };
                        return block.function(params, utils, utils);
                    } catch (e) {
                        console_("error", [e.stack]);
                    }
                };
                extBlockFunc[block.type] = func;
                regDomainFunction(block.type, func);
            });
            // 注册 action 类型的辅助函数
            function regAction(id) {
                adapter.registerAction(heart, id, (...args) => {
                    log(id, "trigger", ...args);
                });
            }
            // 注册所有 events 的 domain function
            ext.events.forEach(event => {
                regAction(`ext_${ext.type}_${event.type}`);
                if (event.params)
                    event.params.forEach(param => {
                        const paramBlockType = `ext_${ext.type}_${event.type}__event_param__${param.type}`;
                        regDomainFunction(paramBlockType, async (_, __, ___, utils) => {
                            // KN Next 的 interpreter internals 直接提供 get_action_parameter
                            if (typeof utils?.get_action_parameter === "function") {
                                const value = await utils.get_action_parameter(param.type);
                                if (value !== undefined) return value;
                                // 值尚未写入时回到轮询，避免事件刚触发时取到空
                                while (utils.get_action_parameter(param.type) === undefined) {
                                    await new Promise(resolve => requestAnimationFrame(resolve));
                                }
                                return utils.get_action_parameter(param.type);
                            }
                            log(utils.runtime_manager);
                            const getActionParam = () => utils.runtime_manager.interpreters[Object.keys(utils.runtime_manager.interpreters).find(key => key.startsWith("__action_responder_interpreter__"))].action_parameters;
                            while (!getActionParam()) await new Promise(resolve => requestAnimationFrame(resolve));
                            return getActionParam()[param.type];
                        });
                    });
            });
            adapter.onExtInstalled?.();
            log(ext.type, "installed", ext);
            // KN：把扩展积木接进「复制所有积木文本 / 粘贴文本为积木」，否则含扩展积木的作品转文本会报未知指令
            registerExtBlockText(ext);
            knNewToast(`已安装「${ext.title}」(${ext.type})`, "icn_success", 5000);
        } catch (e) {
            // 先落到控制台：宿主弹窗在早期（knPro 还没摸出 DialogApi）可能不可用，
            // 只靠弹窗会把真正的失败原因一起吞掉。这里只能用 try 外部可见的 fileName，
            // `ext` 是在 try 里声明的，catch 里引用会再抛一次 ReferenceError。
            error(`扩展安装失败：${fileName}`, e);
            // 安装期 knPro 可能还没把 DialogApi 摸出来，兜到 toast，别让报错本身再抛一次
            if (env === ENV.KN && kn.DialogApi?.openMessage)
                kn.DialogApi.openMessage([
                    {
                        key: Blockly.utils.gen_uid(),
                        message: "扩展安装时出错",
                        description: e.stack,
                    },
                ]);
            else knNewToast("扩展安装时出错：" + e, "icn_error", 10000);
        }
    }

export { installExt };
