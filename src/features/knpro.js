import { SCRIPT_NAME } from "../core/env.js";
import { kn, webpackReq } from "../core/store.js";
import { log, isPlayer, isPC, storage, getElement, getBlockly, getWorkspace, getBlockDefine } from "../core/utils.js";
import { knNewToast } from "../ui/toast.js";
import { processResponseText } from "./workdata.js";

    // ==================== KittenN Pro ====================
    async function knPro() {
        for (const id of Object.keys(webpackReq.m)) {
            // StageUtils
            try {
                const cacheEntry = webpackReq(id);
                if (cacheEntry.getStageTarget) {
                    kn.stageUtils = {};
                    Object.assign(kn.stageUtils, cacheEntry);
                }
            } catch (e) {}
            if (isPlayer()) {
            } else {
                // 弹窗对象
                try {
                    const cacheEntry = webpackReq(id);
                    if (cacheEntry.DialogApi) {
                        Object.assign(kn, cacheEntry);
                    }
                } catch (e) {}
                // 控制台对象
                try {
                    const cacheEntry = webpackReq(id);
                    // Object.keys(cacheEntry)
                    for (const key of ["x"]) {
                        try {
                            if (cacheEntry[key].instance.addError) {
                                kn.ErrorCollector = cacheEntry[key].instance;
                                // kn.ErrorCollector.addError({
                                //     id: Blockly.mainWorkspace.get_all_blocks()[0],
                                //     type: "warning",
                                //     visible: true,
                                //     color: "",
                                //     entityId: "700824a5-44a8-4d03-a7e8-aa95d87e9b2a",
                                //     entityName: "背景",
                                //     entityUlr: "https://creation.bcmcdn.com/neko/assets/image/img_stage_defult_portrait.png",
                                //     screenId: "700824a5-44a8-4d03-a7e8-aa95d87e9b2a",
                                //     screenName: "屏幕1",
                                //     description: "是的，这是自定义输出",
                                //     blinkErrorTitle: "控制台提示",
                                //     blinkErrorText: '"已执行"',
                                //     currentFrame: {
                                //         proc_id: "__main__",
                                //         proc_call_bid: "",
                                //         proc_parameters: {},
                                //     },
                                // });
                            }
                        } catch (e) {}
                    }
                } catch (e) {}
                // 文字解析器
                try {
                    const cacheEntry = webpackReq(id);
                    if (cacheEntry.BlockParser) {
                        log("?????", id, webpackReq(id));
                        const BlockParser = cacheEntry.BlockParser;
                        cacheEntry.BlockParser = function () {
                            const blockParser = BlockParser.apply(arguments);
                            log("BlockParser", blockParser);
                            return blockParser;
                        };
                        log("ok");
                        Object.assign(kn, cacheEntry);
                    }
                } catch (e) {
                    log(e);
                }
                function hijackFunc(fn, callback) {
                    return function (...args) {
                        const context = this;
                        const getResult = () => fn.apply(context, args);
                        return callback.call(context, args, getResult);
                    };
                }
                // 移动端SDK劫持
                if (!isPC()) {
                    try {
                        const cacheEntry = webpackReq(id);
                        if (cacheEntry.$.sdk) {
                            const sdk = cacheEntry.$.sdk;
                            log("sdk", sdk, id);
                            // 作品加载
                            sdk.network.jsonFetch = hijackFunc(sdk.network.jsonFetch, (args, getr) => {
                                const r = getr();
                                const options = args[0];
                                if (options && typeof options.url === "string" && options.url.endsWith(".bcmkn"))
                                    return new Promise((resolve, reject) => {
                                        r.then(data => {
                                            log("jsonFetch", options, data);
                                            if (data.body.status === 200) processResponseText(data.body.body);
                                            resolve(data);
                                        }).catch(reject);
                                    });
                                return r;
                            });
                        }
                    } catch (e) {}
                }
            }
        }
        if (isPlayer()) {
        } else {
            (() => {
                const dtb = Blockly.xml.dom_to_block;
                Blockly.xml.dom_to_block = function (...args) {
                    const result = dtb.apply(this, args);
                    // log(...args, 'dom to block', result);
                    // result.child_blocks[0].set_colour_by_key(result)
                    return result;
                };
            })();
            // 拦截 Web -> Native
            (() => {
                const call = dsBridge.call;
                dsBridge.call = function () {
                    log("call", ...arguments);
                    if (arguments[0] === "events.on" && arguments[1]) {
                        function deepEqual(obj1, obj2) {
                            if (obj1 === obj2) return true;
                            if (typeof obj1 !== "object" || obj1 === null || typeof obj2 !== "object" || obj2 === null) {
                                return false;
                            }
                            const keys1 = Object.keys(obj1);
                            const keys2 = Object.keys(obj2);
                            if (keys1.length !== keys2.length) return false;
                            return keys1.every(key => deepEqual(obj1[key], obj2[key]));
                        }
                        if (
                            deepEqual(arguments[1], {
                                name: "UI",
                                target: { id: "NEKO", type: "TOOL" },
                                value: { button: "EXIT", type: "BUTTON" },
                            })
                        ) {
                            kn.DialogApi.openMessage([
                                {
                                    key: "a",
                                    message: "666",
                                    description: "你点了菜单对吧",
                                },
                            ]);
                        }
                    }
                    const result = call.apply(this, arguments);
                    log("result", result);
                    return result;
                };
            })();
            // 更新检查
            (async () => {
                async function checkKnUpdate(version) {
                    const last = storage.get("knVersion") || "0.0.0";
                    if (version !== last) {
                        storage.set("knVersion", version);
                        const dialogContainer = await getElement("#DialogContainer");
                        //prettier-ignore
                        dialogContainer.insertAdjacentHTML("beforeend", `<div class="${SCRIPT_NAME} KittenNVersion_wrapper__Gd3xK enter-done" style="color:rgba(0,0,0,.85);font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica Neue,Arial,Noto Sans,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol,Noto Color Emoji;font-size:14px;pointer-events:auto;box-sizing:border-box;background:#fff;border-radius:24px;bottom:0;display:flex;flex-direction:column;left:0;margin:auto;overflow:hidden;position:fixed;right:0;top:0;z-index:var(--z-index-modal);width:400px;height:200px;"><div style="color:var(--T1);cursor:pointer;display:flex;font-size:24px;position:absolute;right:16px;top:16px;width:24px;" class="KittenNVersion_closeButton__h3KtN"><i style="display:inline-block;line-height:0;text-align:center;text-rendering:optimizeLegibility;text-transform:none;vertical-align:-.125em;"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_close"></use></svg></i></div><div class="KittenNVersion_container__ByGXd"><div class="KittenNVersion_right__Ws8k6"><div class="KittenNVersion_rightContent__npwS4"><div class="KittenNVersion_header__rqn-A">KittenN 新版本提醒</div><div class="KittenNVersion_content__6aVfp"><div class="KittenNVersion_contentItem__xZhow"><i class="IconFont_wrapper__FPeRA KittenNVersion_iconWrapper__Adswj"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_point"></use></svg></i><div class="KittenNVersion_textWrapper__9XIWE">当前版本：${version}</div></div><div class="KittenNVersion_contentItem__xZhow"><i class="IconFont_wrapper__FPeRA KittenNVersion_iconWrapper__Adswj"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_point"></use></svg></i><div class="KittenNVersion_textWrapper__9XIWE">上次版本：${last}</div></div></div><div class="KittenNVersion_bottom__rL53H"><a target="_blank" rel="noopener noreferrer" class="KittenNVersion_textWrapper__9XIWE" href="https://github.com/BetterNemo-Team/TanyueKn_OfflinePackage_Getter/issues">探月离线包更新<i class="IconFont_wrapper__FPeRA KittenNVersion_chevronRigth__mDmNl"><svg width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false"><use xlink:href="#icn_version_chevron-right"></use></svg></i></a></div></div></div></div></div><div class="${SCRIPT_NAME} Mask_maskDialogWrapper__xpI4Z"><div class="Mask_maskDialog__YAj4V enter-done"></div></div>`);
                        const dialog = await getElement(`div.${SCRIPT_NAME}.KittenNVersion_wrapper__Gd3xK`);
                        const closeButton = dialog.querySelector("div.KittenNVersion_closeButton__h3KtN");
                        const mask = await getElement(`div.${SCRIPT_NAME}.Mask_maskDialogWrapper__xpI4Z`);
                        closeButton.addEventListener("click", () => {
                            dialog.remove();
                            mask.remove();
                        });
                    }
                }
                for (const id of Object.keys(webpackReq.m)) {
                    try {
                        const cacheEntry = webpackReq(id);
                        const versionStr = cacheEntry.i || cacheEntry.i8;
                        if (versionStr)
                            if (versionStr.startsWith("1.")) {
                                checkKnUpdate(versionStr);
                                (async () => {
                                    while ((await getElement("#init-loading")).style.display !== "none") await new Promise(resolve => requestAnimationFrame(resolve));
                                    log("KittenN Version", versionStr);
                                    knNewToast("当前 KittenN 版本：" + versionStr, "icn_success", 5000);
                                })();
                            }
                    } catch (e) {}
                }
            })();
            // 优化 - 强力删除所有积木
            (async () => {
                const Blocly = await getBlockly();
                await getWorkspace();
                Blockly.mainWorkspace.options.context_menu.workspace.push(ws => {
                    const cnt = ws.get_all_blocks().length;
                    return {
                        text: `[BKN] 强力删除所有积木 (${cnt} 块)`,
                        name: "delete_all",
                        enabled: true,
                        callback: () => {
                            ws.get_all_blocks().forEach(block => {
                                try {
                                    if (block.type === "procedures_2_defnoreturn") return;
                                    block.dispose();
                                } catch (e) {}
                            });
                        },
                    };
                });
                log("优化 - 强力删除所有积木 选项已添加");
            })();
            // 美化 - 猫猫积木
            (async () => {
                const catBlockOptions = {
                    facing_the_mouse: true,
                };
                let eventBlocks = [];
                const Blockly = await getBlockly();
                const blockDefs = {};
                for (const type of Object.keys(Blockly.Blocks)) {
                    try {
                        const blockDef = getBlockDefine(type);
                        blockDefs[type] = blockDef;
                        if (blockDef.args0.find(arg => arg.type === "field_icon")) eventBlocks.push(type);
                    } catch (e) {}
                }
                function catBlock(event) {
                    let blocks = [];
                    eventBlocks.forEach(type => {
                        document.querySelectorAll(`#BLINK_WORKSPACE > div.injectionDiv.light > svg.blocklyWsDragSurface > g.blocklyBlockCanvas > g.${type}.blocklyDraggable`).forEach(block => {
                            blocks.push(block);
                        });
                    });
                    blocks.forEach(block => {
                        if (block.getAttribute("data-cat-hat") == "true") {
                            return;
                        }
                        block.setAttribute("data-cat-hat", "true");
                        const path = block.querySelector("path.blocklyPath");
                        if (!path) return;
                        const fill_color = path.getAttribute("fill");
                        const stroke_color = path.getAttribute("stroke");
                        const cat_bodys = {
                            normal: `<path d="M0,31.1505L96,31.0505C93.4,28.8505,90.5,26.7505,87.5,24.9505C88.5,12.4505,82.2,1.65046,79.1,0.150455C75.4,-1.64955,62.6,13.2505,60.7,15.5505C52.3,14.2505,43.7,14.2505,35.3,15.5505C33.4,13.2505,20.6,-1.64954,16.9,0.150455C13.8,1.65046,7.5,12.4505,8.5,24.9505C5.5,26.8505,2.6,28.8505,0,31.1505Z" fill="${fill_color}" fill-opacity="1" style="mix-blend-mode:passthrough"></path><path d="M87.7428,25.8792Q92.1454,28.5208,96.177,31.9321L96.823,31.1688Q92.8506,27.8076,88.5218,25.1813Q89.1223,16.7813,85.7996,8.73462Q84.4545,5.47695,82.7681,3.11031Q81.1561,0.847955,79.8178,0.20038099999999998Q77.1518,-1.0966,69.3767,6.45427Q64.9379,10.765,60.9956,15.5134Q48.5,13.622,36.0044,15.5134Q32.0621,10.765,27.6233,6.45427Q19.8482,-1.09659,17.1813,0.200839Q15.8439,0.847939,14.2319,3.1103Q12.5455,5.47689,11.2003,8.73462Q7.87622,16.7849,8.47875,25.1892Q3.36954,28.4445,0.168713,31.276L0.831287,32.025Q4.0512999999999995,29.1765,9.26753,25.8729L9.52247,25.7114L9.49841,25.4106Q8.83266,17.0887,12.1247,9.11629Q13.4262,5.96417,15.0463,3.69061Q16.5098,1.63664,17.6187,1.100074Q19.6548,0.10954799999999998,26.9267,7.17165Q31.4282,11.5433,35.4145,16.3689L35.5956,16.588L35.8765,16.5446Q48.5,14.5909,61.1235,16.5446L61.4044,16.588L61.5855,16.3689Q65.5719,11.5433,70.0733,7.17164Q77.3452,0.109545,79.3822,1.100542Q80.4902,1.63665,81.9537,3.69061Q83.5738,5.96424,84.8754,9.11629Q88.1673,17.0889,87.5016,25.4106L87.4769,25.7197L87.7428,25.8792Z" fill-rule="evenodd" fill="${stroke_color}" fill-opacity="1" style="mix-blend-mode:passthrough"></path>`,
                            left: `<g transform="matrix(-1,0,0,1,192.64599609375,0)"><g><path d="M96.322998046875,31.6397578125L192.322998046875,31.5397578125C189.722998046875,29.3397578125,186.822998046875,27.2397578125,183.822998046875,25.4397578125C188.822998046875,21.4892578125,191.922998046875,7.9892578125,188.822998046875,6.4892578125C187.066398046875,5.6346778125,182.01879804687502,7.7442178125,176.152498046875,10.1959878125C169.662498046875,12.9083578125,162.17029804687502,16.0396578125,157.022998046875,16.0397578125C148.622998046875,14.7397578125,140.022998046875,14.7397578125,131.622998046875,16.0397578125C129.722998046875,13.7397578125,116.922998046875,-1.1602821875,113.222998046875,0.6397128125C110.122998046875,2.1397178125,103.822998046875,12.9397578125,104.822998046875,25.4397578125C101.822998046875,27.3397578125,98.922998046875,29.3397578125,96.322998046875,31.6397578125Z" fill="${fill_color}" fill-opacity="1" style="mix-blend-mode:passthrough"/></g><g><path d="M183.565798046875,25.8684578125Q187.968398046875,28.5100578125,191.99999804687502,31.9213578125L192.64599804687498,31.1580578125Q188.82509804687498,27.9249578125,184.674398046875,25.3718578125Q188.071498046875,22.2739578125,189.845598046875,15.1666578125Q190.65739804687502,11.9144578125,190.552198046875,9.5057278125Q190.430198046875,6.7114478125,189.040798046875,6.0391778125Q187.680898046875,5.3776378125,183.87289804687498,6.6276778125Q181.639398046875,7.3608778125,175.959598046875,9.7346578125Q169.235498046875,12.5448578125,165.924498046875,13.6611578125Q160.38429804687502,15.5289578125,157.060998046875,15.5396578125Q144.444198046875,13.5929578125,131.827398046875,15.5026578125Q127.885098046875,10.7542578125,123.446298046875,6.4435278125Q115.67119804687499,-1.1073321875,113.004298046875,0.1900968125Q111.666898046875,0.8371968125,110.054898046875,3.0995578125Q108.368498046875,5.4661478125,107.023298046875,8.7238778125Q103.699218046875,16.7741578125,104.301748046875,25.1784578125Q99.192538046875,28.4337578125,95.991711046875,31.2652578125L96.654285046875,32.0142578125Q99.874298046875,29.1657578125,105.090528046875,25.8621578125L105.345468046875,25.7006578125L105.321408046875,25.3998578125Q104.655658046875,17.0779578125,107.947698046875,9.1055478125Q109.249198046875,5.9534278125,110.869298046875,3.6798678125Q112.332798046875,1.6258978125,113.441698046875,1.0893318125Q115.477798046875,0.09880581249999998,122.749698046875,7.1609078125Q127.251198046875,11.5325578125,131.237498046875,16.3581578125L131.418598046875,16.5772578125L131.699498046875,16.5338578125Q144.322998046875,14.5801578125,156.946498046875,16.5338578125L156.984498046875,16.5397578125L157.022998046875,16.5397578125Q160.516498046875,16.5396578125,166.243998046875,14.6087578125Q169.588498046875,13.4812578125,176.345298046875,10.6573578125Q181.98869804687502,8.298727812500001,184.18479804687502,7.5777978125Q187.607898046875,6.4541278125,188.605198046875,6.9393378125Q189.45719804687502,7.3515678125,189.553198046875,9.5493678125Q189.65209804687498,11.8130578125,188.875398046875,14.9244578125Q187.045098046875,22.2567578125,183.512998046875,25.0473578125L182.945098046875,25.4960578125L183.565798046875,25.8684578125Z" fill-rule="evenodd" fill="${stroke_color}" fill-opacity="1"/></g></g>`,
                            right: `<g><path d="M0.331298828125,31.6397578125L96.331298828125,31.5397578125C93.731298828125,29.3397578125,90.831298828125,27.2397578125,87.831298828125,25.4397578125C92.831298828125,21.4892578125,95.931298828125,7.9892578125,92.831298828125,6.4892578125C91.074698828125,5.6346778125,86.027098828125,7.7442178125,80.160798828125,10.1959878125C73.670798828125,12.9083578125,66.178598828125,16.0396578125,61.031298828125,16.0397578125C52.631298828125,14.7397578125,44.031298828125,14.7397578125,35.631298828125,16.0397578125C33.731298828125,13.7397578125,20.931298828125,-1.1602821875,17.231298828125,0.6397128125C14.131298828125,2.1397178125,7.831298828125,12.9397578125,8.831298828125,25.4397578125C5.831298828125,27.3397578125,2.931298828125,29.3397578125,0.331298828125,31.6397578125Z" fill="${fill_color}" fill-opacity="1" style="mix-blend-mode:passthrough"/></g><g><path d="M87.574098828125,25.8684578125Q91.976698828125,28.5100578125,96.008298828125,31.9213578125L96.654298828125,31.1580578125Q92.833398828125,27.9249578125,88.682698828125,25.3718578125Q92.079798828125,22.2739578125,93.853898828125,15.1666578125Q94.665698828125,11.9144578125,94.560498828125,9.5057278125Q94.438498828125,6.7114478125,93.049098828125,6.0391778125Q91.689198828125,5.3776378125,87.881198828125,6.6276778125Q85.647698828125,7.3608778125,79.967898828125,9.7346578125Q73.243798828125,12.5448578125,69.932798828125,13.6611578125Q64.392598828125,15.5289578125,61.069298828125,15.5396578125Q48.452498828125,13.5929578125,35.835698828125,15.5026578125Q31.893398828125,10.7542578125,27.454598828125,6.4435278125Q19.679498828125,-1.1073321875,17.012598828125,0.1900968125Q15.675198828125,0.8371968125,14.063198828125,3.0995578125Q12.376798828125,5.4661478125,11.031598828125,8.7238778125Q7.707518828125,16.7741578125,8.310048828125,25.1784578125Q3.200838828125,28.4337578125,0.000011828125000001855,31.2652578125L0.662585828125,32.0142578125Q3.882598828125,29.1657578125,9.098828828125,25.8621578125L9.353768828125,25.7006578125L9.329708828125,25.3998578125Q8.663958828125,17.0779578125,11.955998828125,9.1055478125Q13.257498828125,5.9534278125,14.877598828125,3.6798678125Q16.341098828125,1.6258978125,17.449998828125,1.0893318125Q19.486098828125,0.09880581249999998,26.757998828125,7.1609078125Q31.259498828125,11.5325578125,35.245798828125,16.3581578125L35.426898828125,16.5772578125L35.707798828125,16.5338578125Q48.331298828125,14.5801578125,60.954798828125,16.5338578125L60.992798828125,16.5397578125L61.031298828125,16.5397578125Q64.524798828125,16.5396578125,70.252298828125,14.6087578125Q73.596798828125,13.4812578125,80.353598828125,10.6573578125Q85.996998828125,8.298727812500001,88.193098828125,7.5777978125Q91.616198828125,6.4541278125,92.613498828125,6.9393378125Q93.465498828125,7.3515678125,93.561498828125,9.5493678125Q93.660398828125,11.8130578125,92.883698828125,14.9244578125Q91.053398828125,22.2567578125,87.521298828125,25.0473578125L86.953398828125,25.4960578125L87.574098828125,25.8684578125Z" fill-rule="evenodd" fill="${stroke_color}" fill-opacity="1"/></g>`,
                        };
                        const cat_hat_html = `<g style="transform: translate(15px, -30px);" class="cat_hat"><g class="cat_hat_body">${cat_bodys["normal"]}</g><g fill="#000000" style="transform: translate(6.1845px, 32.3896px);" class="cat_hat_eyes"><path d="M25.2-1.1c0.1,0,0.2,0,0.2,0l8.3-2.1l-7-4.8c-0.5-0.3-1.1-0.2-1.4,0.3s-0.2,1.1,0.3,1.4L29-4.1l-4,1c-0.5,0.1-0.9,0.7-0.7,1.2C24.3-1.4,24.7-1.1,25.2-1.1z" fill-opacity="0" class="cat_hat_left_eye2"></path><path d="M62.4-1.1c-0.1,0-0.2,0-0.2,0l-8.3-2.1l7-4.8c0.5-0.3,1.1-0.2,1.4,0.3s0.2,1.1-0.3,1.4l-3.4,2.3l4,1c0.5,0.1,0.9,0.7,0.7,1.2C63.2-1.4,62.8-1.1,62.4-1.1z" fill-opacity="0" class="cat_hat_right_eye2"></path><circle cx="59.2" cy="-3.3" r="3.4" fill-opacity="0.6" class="cat_hat_right_eye1"></circle><circle cx="29.1" cy="-3.3" r="3.4" fill-opacity="0.6" class="cat_hat_left_eye1"></circle><path d="M45.6,0.1c-0.9,0-1.7-0.3-2.3-0.9c-0.6,0.6-1.3,0.9-2.2,0.9c-0.9,0-1.8-0.3-2.3-0.9c-1-1.1-1.1-2.6-1.1-2.8c0-0.5,0.5-1,1-1l0,0c0.6,0,1,0.5,1,1c0,0.4,0.1,1.7,1.4,1.7c0.5,0,0.7-0.2,0.8-0.3c0.3-0.3,0.4-1,0.4-1.3c0-0.1,0-0.1,0-0.2c0-0.5,0.5-1,1-1l0,0c0.5,0,1,0.4,1,1c0,0,0,0.1,0,0.2c0,0.3,0.1,0.9,0.4,1.2C44.8-2.2,45-2,45.5-2s0.7-0.2,0.8-0.3c0.3-0.4,0.4-1.1,0.3-1.3c0-0.5,0.4-1,0.9-1.1c0.5,0,1,0.4,1.1,0.9c0,0.2,0.1,1.8-0.8,2.8C47.5-0.4,46.8,0.1,45.6,0.1z" fill-opacity="0.6"></path></g><path d="M73.1-15.6c1.7-4.2,4.5-9.1,5.8-8.5c1.6,0.8,5.4,7.9,5,15.4c0,0.6-0.7,0.7-1.1,0.5c-3-1.6-6.4-2.8-8.6-3.6C72.8-12.3,72.4-13.7,73.1-15.6z" fill="#FFD5E6" fill-opacity="" style="transform: translate(-2px, 34px);" class="cat_hat_right_ear"></path><path d="M22.4-15.6c-1.7-4.2-4.5-9.1-5.8-8.5c-1.6,0.8-5.4,7.9-5,15.4c0,0.6,0.7,0.7,1.1,0.5c3-1.6,6.4-2.8,8.6-3.6C22.8-12.3,23.2-13.7,22.4-15.6z" fill="#FFD5E6" fill-opacity="" style="transform: translate(4px, 34px);" class="cat_hat_left_ear"></path></g>`;
                        path.insertAdjacentHTML("afterend", cat_hat_html);
                        const cat_hat = block.querySelector("g.cat_hat");
                        if (!cat_hat) return;
                        const left_eye1 = cat_hat.querySelector(".cat_hat_left_eye1");
                        const left_eye2 = cat_hat.querySelector(".cat_hat_left_eye2");
                        const right_eye1 = cat_hat.querySelector(".cat_hat_right_eye1");
                        const right_eye2 = cat_hat.querySelector(".cat_hat_right_eye2");
                        if (!left_eye1 || !right_eye1 || !left_eye2 || !right_eye2) return;
                        function wink(type1, type2) {
                            type1.style.fillOpacity = "0";
                            type2.style.fillOpacity = "0.6";
                            setTimeout(() => {
                                type1.style.fillOpacity = "0.6";
                                type2.style.fillOpacity = "0";
                            }, 100);
                        }
                        left_eye1.onmouseover = () => wink(left_eye1, left_eye2);
                        right_eye1.onmouseover = () => wink(right_eye1, right_eye2);
                        const cat_body = cat_hat.querySelector(".cat_hat_body");
                        const left_ear = cat_hat.querySelector(".cat_hat_left_ear");
                        const right_ear = cat_hat.querySelector(".cat_hat_right_ear");
                        if (!left_ear || !right_ear) return;
                        function toggle(type, ear) {
                            if (!cat_body) return;
                            ear.style.fillOpacity = "0";
                            cat_body.innerHTML = cat_bodys[type];
                            setTimeout(() => {
                                cat_body.innerHTML = cat_bodys["normal"];
                                ear.style.fillOpacity = "1";
                            }, 80);
                        }
                        left_ear.onmouseover = () => {
                            toggle("left", left_ear);
                            wink(left_eye1, left_eye2);
                            wink(right_eye1, right_eye2);
                        };
                        right_ear.onmouseover = () => {
                            toggle("right", right_ear);
                            wink(left_eye1, left_eye2);
                            wink(right_eye1, right_eye2);
                        };
                    });
                    document.querySelectorAll("g.cat_hat > g.cat_hat_eyes").forEach(cat => {
                        try {
                            if (!catBlockOptions["facing_the_mouse"]) return;
                            let catX = cat.getBoundingClientRect().x;
                            let catY = cat.getBoundingClientRect().y;
                            let x = event.clientX || catX;
                            let y = event.clientY || catY;
                            cat.style.transform = `translate(${(x - catX) / 100 + 4}px, ${(y - catY) / 100 + 32}px)`;
                        } catch (e) {}
                    });
                    window["catBlock"] = catBlock;
                }
                function enableCatBlock() {
                    catBlock({});
                    document.addEventListener("mousemove", catBlock);
                }
                function disableCatBlock() {
                    document.removeEventListener("mousemove", catBlock);
                    document.querySelectorAll("g.cat_hat").forEach(cat => {
                        if (!cat.parentElement) return;
                        cat.parentElement.setAttribute("data-cat-hat", "false");
                        cat.remove();
                    });
                }
                enableCatBlock();
            })();
            // 工具 - 快速添加积木
            (async () => {
                const Blockly = await getBlockly();
                const workspace = await getWorkspace();
                const target = workspace.get_canvas().parentNode;
                let floatingList = null;
                function screenToWorkspace(screenX, screenY, workspace) {
                    const svgRect = workspace.get_parent_svg().getBoundingClientRect();
                    const canvasX = screenX - svgRect.left;
                    const canvasY = screenY - svgRect.top;
                    const scale = workspace.scale;
                    return {
                        x: canvasX / scale - workspace.scroll_xy[0],
                        y: canvasY / scale - workspace.scroll_xy[1],
                    };
                }
                async function showFloatingSearch(clientX, clientY) {
                    if (floatingList) {
                        floatingList.remove();
                        floatingList = null;
                    }
                    const container = document.createElement("div");
                    container.className = "floating-block-search";
                    Object.assign(container.style, {
                        position: "fixed",
                        left: clientX + "px",
                        top: clientY + "px",
                        zIndex: "10000",
                        background: "white",
                        border: "1px solid #ccc",
                        borderRadius: "6px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                        width: "220px",
                        fontFamily: "sans-serif",
                        fontSize: "14px",
                        overflow: "hidden",
                    });
                    const input = document.createElement("input");
                    input.type = "text";
                    input.placeholder = "搜索积木块...";
                    Object.assign(input.style, {
                        width: "100%",
                        boxSizing: "border-box",
                        border: "none",
                        outline: "none",
                        padding: "8px 12px",
                        fontSize: "inherit",
                        borderBottom: "1px solid #eee",
                    });
                    container.appendChild(input);

                    // 搜索结果列表
                    const list = document.createElement("ul");
                    Object.assign(list.style, {
                        listStyle: "none",
                        margin: "0",
                        padding: "4px 0",
                        maxHeight: "200px",
                        overflowY: "auto",
                    });
                    container.appendChild(list);

                    // 当前高亮索引
                    let highlightedIndex = -1;

                    // 渲染列表项
                    async function renderList(filterText = "") {
                        list.innerHTML = "";
                        const lowerFilter = filterText.toLowerCase();
                        const filtered = Object.keys(Blockly.Blocks)
                            .map(type => {
                                const block = getBlockDefine(type);
                                let label = block.message0;
                                if (label.startsWith("%{BKY_")) {
                                    label = label.slice(6, block.message0.length - 1);
                                    label = Blockly.Msg[label] || label;
                                }
                                return {
                                    label,
                                    type,
                                };
                            })
                            .filter(b => b.label.toLowerCase().includes(lowerFilter) || b.type.toLowerCase().includes(lowerFilter));

                        if (filtered.length === 0) {
                            const empty = document.createElement("li");
                            empty.textContent = "无匹配积木";
                            Object.assign(empty.style, {
                                padding: "8px 12px",
                                color: "#999",
                                fontStyle: "italic",
                            });
                            list.appendChild(empty);
                            highlightedIndex = -1;
                            return;
                        }

                        filtered.forEach((block, idx) => {
                            const li = document.createElement("li");
                            li.textContent = block.label;
                            li.dataset.type = block.type;
                            li.dataset.index = idx;
                            Object.assign(li.style, {
                                padding: "6px 12px",
                                cursor: "pointer",
                                transition: "background 0.1s",
                                background: idx === highlightedIndex ? "#e0f0ff" : "transparent",
                            });
                            li.addEventListener("mouseenter", () => {
                                highlightedIndex = idx;
                                updateHighlight();
                            });
                            li.addEventListener("mousedown", e => {
                                e.preventDefault(); // 防止输入框失去焦点
                                selectBlock(block.type);
                            });
                            list.appendChild(li);
                        });
                    }

                    // 更新高亮
                    function updateHighlight() {
                        const items = list.querySelectorAll("li[data-type]");
                        items.forEach((li, idx) => {
                            li.style.background = idx === highlightedIndex ? "#e0f0ff" : "transparent";
                        });
                        // 滚动到可见
                        const active = list.querySelector(`li[data-index="${highlightedIndex}"]`);
                        if (active) {
                            active.scrollIntoView({ block: "nearest" });
                        }
                    }

                    // 选中某个块，生成并关闭悬浮框
                    function selectBlock(type) {
                        // 生成块的工作区坐标（使用弹出时的屏幕坐标）
                        const pos = screenToWorkspace(parseInt(container.style.left), parseInt(container.style.top), workspace);
                        const block = workspace.new_block(type);
                        block.init_svg();
                        block.move_by([pos.x, pos.y]);
                        block.render();
                        // 关闭悬浮框
                        container.remove();
                        floatingList = null;
                    }

                    // 输入过滤
                    input.addEventListener("input", async () => {
                        highlightedIndex = 0; // 重新搜索时高亮第一个
                        await renderList(input.value);
                    });

                    // 键盘事件
                    container.addEventListener("keydown", e => {
                        const items = list.querySelectorAll("li[data-type]");
                        if (e.key === "ArrowDown") {
                            e.preventDefault();
                            if (items.length > 0) {
                                highlightedIndex = Math.min(highlightedIndex + 1, items.length - 1);
                                updateHighlight();
                            }
                        } else if (e.key === "ArrowUp") {
                            e.preventDefault();
                            if (items.length > 0) {
                                highlightedIndex = Math.max(highlightedIndex - 1, 0);
                                updateHighlight();
                            }
                        } else if (e.key === "Enter") {
                            e.preventDefault();
                            if (highlightedIndex >= 0 && items.length > 0) {
                                const type = items[highlightedIndex].dataset.type;
                                selectBlock(type);
                            }
                        } else if (e.key === "Escape") {
                            container.remove();
                            floatingList = null;
                        }
                    });

                    // 点击容器外部关闭（延迟处理，避免与创建时的 click 冲突）
                    const closeHandler = e => {
                        if (!container.contains(e.target)) {
                            container.remove();
                            floatingList = null;
                            document.removeEventListener("mousedown", closeHandler);
                        }
                    };
                    // 延迟绑定，避免当前 shift+click 的 mouseup 立即触发关闭
                    setTimeout(() => {
                        document.addEventListener("mousedown", closeHandler);
                    }, 0);

                    // 挂载到 body
                    document.body.appendChild(container);
                    floatingList = container;

                    // 初始渲染（全部显示）
                    await renderList("");
                    // 自动聚焦输入框
                    input.focus();
                }

                // 绑定 shift+click 事件
                target.addEventListener("click", function (event) {
                    if (event.shiftKey) {
                        // 阻止默认行为（避免 Blockly 自身也可能处理 click）
                        event.preventDefault();
                        event.stopPropagation();
                        console.log("Shift + 点击触发悬浮搜索");
                        showFloatingSearch(event.clientX, event.clientY);
                    }
                });
            })();
        }
    }
export { knPro };
