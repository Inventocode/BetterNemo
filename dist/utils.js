// AUTO-GENERATED from bn/utils/ — 请修改 bn/ 下的源码后重新 npm run build

(() => {
  // bn/utils/state.js
  var blockObjects = [];
  var rootBlockChecks = [];
  window.blockObjects = blockObjects;
  window.rootBlockChecks = rootBlockChecks;
  function appendBlockObjects(blocks) {
    blockObjects = blockObjects.concat(blocks);
    window.blockObjects = blockObjects;
  }

  // bn/utils/wait.js
  var isBlocklyLoaded = async () => {
    while (!window["Blockly"]) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    return Blockly;
  };
  var isBlocklyMainworkspaceLoaded = async () => {
    await isBlocklyLoaded();
    while (!Blockly.mainWorkspace) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    return Blockly.mainWorkspace;
  };
  var isToolboxLoaded = async () => {
    while (!Blockly.mainWorkspace.get_toolbox()) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    return Blockly.mainWorkspace.get_toolbox();
  };
  var isElementLoaded = async (element) => {
    while (!document.querySelector(element)) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    return document.querySelector(element);
  };
  var isRunmgrHooked = async () => {
    while (!window.get_run_mgr()) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    return window.get_run_mgr();
  };
  var waitHook = async (name) => {
    while (!window["Hook" + name]) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    return window["Hook" + name].exports;
  };
  var waitGetGlobal = async (name) => {
    while (!window[name]) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    return window[name];
  };

  // bn/utils/blocks.js
  function regToolbox(name, icon, color, blocks, selectedColor = "white") {
    function addStyle(style) {
      const styleElement = document.getElementById("toolbox-style");
      if (!styleElement) {
        const styleElement2 = document.createElement("style");
        styleElement2.id = "toolbox-style";
        styleElement2.textContent = style;
        document.head.appendChild(styleElement2);
      } else styleElement.textContent += style;
    }
    const toolboxObject = {
      color,
      name: "toolbox-" + name,
      icon: { font_id: icon },
      blocks: blocks.flat(1).map((block) => str2xml(block))
    };
    setTimeout(() => {
      const toolbox = Blockly.mainWorkspace.get_toolbox();
      toolbox.add(toolbox.new_node(toolboxObject));
      addStyle(`#toolbox-${name}.blocklyTreeSelected>div>svg { fill: ${selectedColor};}#toolbox-${name}{box-shadow: 4px 0px 0px ${color}}`);
    }, 1e3);
  }
  var str2xml = function(str) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(str, "text/xml");
    return doc.firstChild;
  };
  async function regDomainFunction(name, func, error_msg = "") {
    const registry = window.get_run_mgr().registry;
    registry.domain_function[name] = func;
    registry.domain_function_list.push(func);
    registry.domain_function_index[name] = registry.domain_function_types.push(name) - 1;
    const i18n = (await waitHook("MsgZhCN")).ZH_CN;
    if (error_msg) i18n["domain_function_error/" + name] = error_msg;
  }
  function rewriteDomainFunction(name, func) {
    const registry = window.get_run_mgr().registry;
    registry.domain_function[name] = func;
    const index = registry.domain_function_index[name];
    registry.domain_function_list[index] = func;
  }

  // bn/utils/actions.js
  function regAction(action_type) {
    const registry = window.get_run_mgr().registry;
    var r = {
      namespace: "",
      id: action_type.id
    };
    if (action_type.statefulness !== void 0) {
      r.statefulness = action_type.statefulness;
    }
    registry.register_action_type(r);
    action_type.responder_blocks.forEach(function(r2) {
      registry.register({
        namespace: "",
        id: r2.id,
        respond: {
          to_action: {
            namespace: "",
            id: action_type.id
          },
          type: r2.type,
          async: r2.async,
          priority: r2.priority,
          entity_specific: action_type.entity_specific,
          trigger_function: r2.trigger_function,
          filter_arg_names: r2.filter_arg_names
        }
      });
    });
    return;
  }
  window["customEvents"] = [];
  function regSimpleEvent(eventBlockId) {
    regAction({
      id: eventBlockId,
      entity_specific: false,
      responder_blocks: [
        {
          id: eventBlockId,
          type: "action",
          async: false
        }
      ]
    });
    regDomainFunction(eventBlockId, () => {
    });
  }
  function checkRootBlock({ blockType = "", rootBlockTypes = [] }) {
    Blockly.mainWorkspace.get_all_blocks().filter((block) => block.type == blockType).forEach((block) => {
      if (block.get_colour() != Blockly.theme.disabled_color.fill) block._color = block.get_colour();
      if (block.get_root_block()) {
        if (rootBlockTypes.includes(block.get_root_block().type)) {
          if (block._color) {
            block.set_colour(block._color);
            return;
          }
        }
      }
      block.set_colour(Blockly.theme.disabled_color.fill);
    });
  }

  // bn/utils/params.js
  function getEventParams(utils) {
    const action_parameters = utils.runtime_manager.interpreters[Object.keys(utils.runtime_manager.interpreters)[0]].action_parameters;
    if (action_parameters) {
      return action_parameters;
    }
    return void 0;
  }
  async function defineEventParam(blockId, text, colorId) {
    const Di = await waitHook("Di");
    Blockly.define_block_with_object("__" + blockId, {
      init: function() {
        const __IS_PC__ = false;
        var thisBlock = this, LabelSerializable = Blockly.di_container.get(Di.BINDING.FieldLabelSerializable), CreateEvent = Blockly.di_container.get(Di.BINDING.CreateEvent), label = LabelSerializable({ text });
        label.on_mouse_down = function(e) {
          e.preventDefault();
        };
        this.append_dummy_input().append_field(label, "TEXT");
        this.set_output(true);
        this.set_inputs_inline(true);
        this.set_colour(Blockly.theme.block_color[colorId].fill, Blockly.theme.block_color[colorId].border);
        this.on_mouse_down = function(n) {
          var i = Blockly.events.get_group();
          if (Blockly.events.set_group(i || true), __IS_PC__ && 0 !== n.button) return n.preventDefault(), void n.stopPropagation();
          var a = thisBlock.workspace.get_gesture(n);
          if (a) {
            var o = a.handle_move.bind(a), s = a.handle_up.bind(a), c = 0, u = false, l = true;
            a.handle_move = function(i2) {
              if (u) o(i2);
              else if (c < 10) c++;
              else if (a.is_dragging_block = true, l || __IS_PC__) {
                var s2 = function() {
                  Blockly.events.disable();
                  const newBlock = thisBlock.workspace.new_block(blockId), thisBlockPos = thisBlock.get_relative_to_surface_xy();
                  return newBlock.move_by(thisBlockPos), newBlock.init_svg(), newBlock.render(), Blockly.events.enable(), Blockly.events.is_enabled() && Blockly.events.fire(
                    CreateEvent({
                      block: newBlock,
                      source: "other"
                    })
                  ), newBlock;
                }();
                s2.select(), a.handle_block_start(n, s2), a.target_block = s2, u = true;
              } else a.cancel();
            }, a.handle_up = function(t) {
              s(t), Blockly.events.set_group(i), l = true;
            };
          }
        };
      }
    });
  }

  // bn/utils/register.js
  function regBlocks(blocks) {
    appendBlockObjects(blocks);
    blocks.forEach((block) => {
      if (block.EventParam) {
        rootBlockChecks.push({
          blockType: block.type,
          rootBlockTypes: [block.EventParam.eventBlockId]
        });
        defineEventParam(block.type, block.text, block.EventParam.colorId);
        block = {
          type: block.type,
          message0: block.text,
          args0: [],
          colour: `%{BKY_${block.EventParam.colorId}}`,
          output: "String"
        };
      }
      if (!block.args0) block.args0 = [];
      Blockly.Blocks[block.type] = {
        init: function() {
          this.jsonInit(block);
        }
      };
    });
  }
  function emitSimpleEvent(name, params = {}) {
    (async function() {
      const Runtime = await waitHook("Runtime");
      Runtime.get_webview_runtime().send_action({
        id: name,
        namespace: "",
        parameters: params
      });
    })();
  }

  // bn/utils/native.js
  var experimentalConfig = {
    webview_debug: true
  };
  async function hijackNative() {
    function sleep(time) {
      return new Promise((r) => setTimeout(r, time));
    }
    let _dsb$returnValue$id, asyncReqType;
    if (window.isPCTestEnv())
      window["_dsbridge"] = {
        call: (...args) => {
          console.log(...args);
        }
      };
    window.setLoaderInfo("等待dsbridge初始化...", 4);
    const dsbridge = await waitHook("Dsbridge");
    const call = dsbridge.call;
    dsbridge.call = (...args) => {
      if (experimentalConfig.webview_debug) {
        console.log("[Webview -> Nemo] args:", ...args);
        window.debugServer.send(
          JSON.stringify({
            type: "w2n",
            data: [...args]
          })
        );
      }
      if (args[0] === "_dsb.returnValue") {
        try {
          const { id, data } = args[1];
          _dsb$returnValue$id = id;
          if (asyncReqType === "REQUEST_ALL_SAVE_DATA") {
            const dataKeys = Object.keys(data.xml);
            dataKeys.sort();
            const WORK_EXT_DATA = {
              CUE: window.BN_CUEL_BRIDGE.CUE_EXTS
            };
            try {
              const workConfig = typeof window.BN_CUEL_BRIDGE.getWorkConfig === "function" ? window.BN_CUEL_BRIDGE.getWorkConfig() : null;
              if (workConfig) WORK_EXT_DATA.CUE_CONFIG = workConfig;
            } catch (e) {
              console.error("读取作品配置失败", e);
            }
            data.xml[dataKeys[0]] += `<BN_WORK_EXT_DATA>${JSON.stringify(WORK_EXT_DATA)}</BN_WORK_EXT_DATA>`;
            args = [
              "_dsb.returnValue",
              {
                id: _dsb$returnValue$id,
                complete: true,
                data
              }
            ];
            const result2 = call.apply(dsbridge, args);
            window.debugServer.send(
              JSON.stringify({
                type: "w2n",
                data: ["数据注入成功", ...args]
              })
            );
            if (experimentalConfig.webview_debug) {
              console.log("[Webview -> Nemo] args:", ...args);
            }
            asyncReqType = void 0;
            return result2;
          }
        } catch (e) {
          window.debugServer.send(
            JSON.stringify({
              type: "w2n",
              data: ["数据注入失败", e.stack]
            })
          );
        }
      }
      if (args.length === 3)
        try {
          const data = JSON.parse(args[1]);
          const payload = data.payload;
          if (data.type === "SELECT_EXTENSIONS_CATEGORIES") {
            mdui.dialog({
              headline: "导入扩展",
              actions: [
                {
                  text: "官方扩展",
                  onClick: () => {
                    call.apply(dsbridge, args);
                  }
                },
                {
                  text: "自定义(选择文件)",
                  onClick: async () => {
                    try {
                      const [fileHandle] = await window.showOpenFilePicker({
                        types: [
                          {
                            description: "扩展文件（.cue.js / TurboWarp .js）",
                            accept: {
                              "text/javascript": [".cue.js", ".js"]
                            }
                          }
                        ],
                        excludeAcceptAllOption: true,
                        multiple: false
                      });
                      const file = await fileHandle.getFile();
                      const reader = new FileReader();
                      reader.onload = () => {
                        window.BN_CUEL_BRIDGE.installExt(reader.result);
                      };
                      reader.readAsText(file);
                    } catch (e) {
                      if (e && e.name === "AbortError") return;
                      console.error("选择文件失败", e);
                    }
                  }
                }
              ],
              closeOnOverlayClick: true
            });
            return;
          }
        } catch (e) {
          console.error(e);
        }
      const result = call.apply(dsbridge, args);
      return result;
    };
    await waitGetGlobal("_dsf");
    await waitGetGlobal("_dsaf");
    const postMessage = _dsf.postMessage;
    window["postMsg"] = _dsf.postMessage;
    _dsf.postMessage = (...args) => {
      window.debugServer.send(
        JSON.stringify({
          type: "n2w",
          data: [...args]
        })
      );
      if (experimentalConfig.webview_debug) console.log("[Nemo -> Webview]", ...args);
      if (args.length === 2) {
        if (args[0] === "INIT_WEBVIEW_DATA") {
          let data = JSON.parse(args[1]);
          window["WEBVIEW_DATA"] = data;
          data.context_menu_with_set_block_visibility = true;
          data.translucent_block_visible = "translucent";
          return postMessage.apply(_dsf, ["INIT_WEBVIEW_DATA", JSON.stringify(data)]);
        }
      }
      return postMessage.apply(_dsf, args);
    };
    const postMessageAsyn = _dsaf.postMessageAsyn;
    window["postMsgAsyn"] = _dsaf.postMessageAsyn;
    _dsaf.postMessageAsyn = async (...args) => {
      window.debugServer.send(
        JSON.stringify({
          type: "n2w async",
          data: [...args]
        })
      );
      if (experimentalConfig.webview_debug) console.log("[Nemo -> Webview] [ASYNC]", ...args);
      asyncReqType = args[0];
      if (asyncReqType === "LOAD_BCM") {
        try {
          const bcmData = JSON.parse(args[1]);
          const xml = {};
          for (const key of Object.keys(bcmData.actors.actors_dict)) xml[key] = ["actors", bcmData.actors.actors_dict[key].blocksXML];
          for (const key of Object.keys(bcmData.scenes.scenes_dict)) xml[key] = ["scenes", bcmData.scenes.scenes_dict[key].blocksXML];
          const dataKeys = Object.keys(xml);
          dataKeys.sort();
          const [storageType, dataText] = xml[dataKeys[0]];
          if (dataText.endsWith("</BN_WORK_EXT_DATA>")) {
            const extDataText = dataText.split("</BN_WORK_EXT_DATA>").slice(-2)[0].split("<BN_WORK_EXT_DATA>").slice(-1)[0];
            const fullLength = `<BN_WORK_EXT_DATA>${extDataText}</BN_WORK_EXT_DATA>`.length;
            window.BN_CUEL_BRIDGE.WORK_EXT_DATA = JSON.parse(extDataText);
            window.BN_CUEL_BRIDGE.emit("workExtDataLoaded");
            bcmData[storageType][storageType + "_dict"][dataKeys[0]].blocksXML = dataText.slice(0, -fullLength);
            window.debugServer.send(
              JSON.stringify({
                type: "CLOG",
                data: ["附加数据", JSON.parse(extDataText)]
              })
            );
            args[1] = JSON.stringify(bcmData);
          }
          await sleep(500);
          return postMessageAsyn.apply(_dsaf, args);
        } catch (e) {
          window.debugServer.send(
            JSON.stringify({
              type: "w2n",
              data: ["附加数据读取失败", e.stack]
            })
          );
        }
      }
      return postMessageAsyn.apply(_dsaf, args);
    };
  }

  // bn/utils/index.js
  Object.assign(window, {
    waitHook,
    waitGetGlobal,
    isBlocklyLoaded,
    isBlocklyMainworkspaceLoaded,
    isToolboxLoaded,
    isElementLoaded,
    isRunmgrHooked,
    regToolbox,
    str2xml,
    regDomainFunction,
    rewriteDomainFunction,
    regAction,
    regSimpleEvent,
    checkRootBlock,
    getEventParams,
    defineEventParam,
    regBlocks,
    emitSimpleEvent,
    experimentalConfig
  });
  hijackNative();
})();
