// 原生桥接劫持：作品数据的扩展数据注入/剥离，以及扩展导入选择文件。
// 依赖 loader 暴露的 window.* 契约。

import { waitHook, waitGetGlobal } from "./wait.js";

export const experimentalConfig = {
    webview_debug: true,
};
export async function hijackNative() {

    function sleep(time) {
        return new Promise(r => setTimeout(r, time));
    }

    let _dsb$returnValue$id, asyncReqType;

    // --------------- 劫持Web向Native发送的数据 ---------------

    if (window.isPCTestEnv())
        window["_dsbridge"] = {
            call: (...args) => {
                console.log(...args);
            },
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
                    data: [...args],
                }),
            );
        }
        if (args[0] === "_dsb.returnValue") {
            try {
                const { id, data } = args[1];
                _dsb$returnValue$id = id;
                if (asyncReqType === "REQUEST_ALL_SAVE_DATA") {
                    // data.block_count = 1145141919;
                    const dataKeys = Object.keys(data.xml);
                    dataKeys.sort();
                    const WORK_EXT_DATA = {
                        CUE: window.BN_CUEL_BRIDGE.CUE_EXTS,
                    };
                    try {
                        const workConfig =
                            typeof window.BN_CUEL_BRIDGE.getWorkConfig === "function"
                                ? window.BN_CUEL_BRIDGE.getWorkConfig()
                                : null;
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
                            data,
                        },
                    ];
                    const result = call.apply(dsbridge, args);
                    window.debugServer.send(
                        JSON.stringify({
                            type: "w2n",
                            data: ["数据注入成功", ...args],
                        }),
                    );
                    if (experimentalConfig.webview_debug) {
                        console.log("[Webview -> Nemo] args:", ...args);
                    }
                    asyncReqType = undefined;
                    return result;
                }
            } catch (e) {
                window.debugServer.send(
                    JSON.stringify({
                        type: "w2n",
                        data: ["数据注入失败", e.stack],
                    }),
                );
            }
        }
        if (args.length === 3)
            try {
                const data = JSON.parse(args[1]);
                const payload = data.payload;
                // if (data.type === 'EDIT_TEXT') {
                //     console.log('[原生劫持 - 文本编辑]', payload);
                //     if (getBrowserVersion() > 86) {
                //         (async () => {
                //             const text = await showFullscreenTextInput(payload.text);
                //             if (text !== null) args[2](text);
                //         })();
                //         return;
                //     }
                //     // else args[2](prompt('请输入文本'));
                //     else return call.apply(dsbridge, args);
                // }
                if (data.type === "SELECT_EXTENSIONS_CATEGORIES") {
                    mdui.dialog({
                        headline: "导入扩展",
                        actions: [
                            {
                                text: "官方扩展",
                                onClick: () => {
                                    call.apply(dsbridge, args);
                                },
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
                                                        "text/javascript": [".cue.js", ".js"],
                                                    },
                                                },
                                            ],
                                            excludeAcceptAllOption: true,
                                            multiple: false,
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
                                },
                            },
                        ],
                        closeOnOverlayClick: true,
                    });
                    // args[2]('["microbit"]');
                    return;
                }
            } catch (e) {
                console.error(e);
            }
        const result = call.apply(dsbridge, args);
        return result;
    };
    // --------------- 劫持Native向Web发送的数据 ---------------
    await waitGetGlobal("_dsf");
    await waitGetGlobal("_dsaf");

    const postMessage = _dsf.postMessage;
    window["postMsg"] = _dsf.postMessage;
    _dsf.postMessage = (...args) => {
        window.debugServer.send(
            JSON.stringify({
                type: "n2w",
                data: [...args],
            }),
        );
        if (experimentalConfig.webview_debug) console.log("[Nemo -> Webview]", ...args);
        if (args.length === 2)
            if (args[0] === "INIT_WEBVIEW_DATA") {
                let data = JSON.parse(args[1]);
                window["WEBVIEW_DATA"] = data;
                // 启用教师端的积木隐藏功能
                data.context_menu_with_set_block_visibility = true;
                // 启用显示隐藏积木
                data.translucent_block_visible = "translucent";
                // 给Nemo修改后的数据
                return postMessage.apply(_dsf, ["INIT_WEBVIEW_DATA", JSON.stringify(data)]);
            }
        return postMessage.apply(_dsf, args);
    };
    const postMessageAsyn = _dsaf.postMessageAsyn;
    window["postMsgAsyn"] = _dsaf.postMessageAsyn;
    _dsaf.postMessageAsyn = async (...args) => {
        window.debugServer.send(
            JSON.stringify({
                type: "n2w async",
                data: [...args],
            }),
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
                            data: ["附加数据", JSON.parse(extDataText)],
                        }),
                    );
                    args[1] = JSON.stringify(bcmData);
                }
                await sleep(500);
                return postMessageAsyn.apply(_dsaf, args);
            } catch (e) {
                window.debugServer.send(
                    JSON.stringify({
                        type: "w2n",
                        data: ["附加数据读取失败", e.stack],
                    }),
                );
            }
        }
        return postMessageAsyn.apply(_dsaf, args);
    };
}
