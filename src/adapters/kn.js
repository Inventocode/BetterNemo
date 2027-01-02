// Kitten N 编辑器适配器（kn.codemao.cn/editor）。

import { Adapter, clickFirstSelector } from "./base.js";
import { exts, webpackReq, heart, setWebpackReq, setHeart, kn as knStore, isTurboWarpExt } from "../core/store.js";
import { log, getElement, getWorkspace } from "../core/utils.js";
import { ensureStyles } from "../ui/styles.js";
import { scanCachedModules, probeFactories } from "../core/probe.js";

/** 首次未命中后先等宿主启动一会儿，避免在启动过程中提前实例化模块 */
const HEART_PROBE_DELAY = 600;
/** 兜底探测的最小间隔，避免 main 的获取循环每帧都全量扫描工厂源码 */
const HEART_PROBE_INTERVAL = 500;
let firstHeartMiss = 0;
let lastHeartProbe = 0;

export class KnAdapter extends Adapter {
    async getWebpackReq() {
        if (window.__req && typeof window.__req.c === "object") {
            setWebpackReq(window.__req);
            log("复用已有 window.__req");
            return true;
        }
        const reqGetter2 = __webpack_require__ => {
            window.__req = __webpack_require__;
            setWebpackReq(__webpack_require__);
            log("已捕获 __webpack_require__");
        };
        while (!window.webpackChunkneko) await new Promise(resolve => requestAnimationFrame(resolve));
        window.webpackChunkneko.push([["__require_getter__"], {}, reqGetter2]);
        while (!webpackReq) await new Promise(resolve => requestAnimationFrame(resolve));
        return true;
    }

    async getHeart() {
        // 只从 exports 里取 heart，不依赖模块 id
        const pickHeart = exportsValue => {
            const isModuleExports = value => value !== null && (typeof value === "object" || typeof value === "function");
            if (!isModuleExports(exportsValue)) return undefined;
            const candidates = [exportsValue.cG, exportsValue.heart, exportsValue, exportsValue.default];
            for (const candidate of candidates) {
                try {
                    const core = candidate?.instance?.heart?.core || candidate?.heart?.core;
                    if (core) return core;
                } catch (e) {}
            }
            return undefined;
        };

        // 1) 常规路径：只读已实例化的模块，零副作用
        let core = scanCachedModules(webpackReq, pickHeart);
        // 2) 兜底：宿主启动过程中 heart 模块会自然实例化，先等一段时间；
        //    仍取不到才实例化「源码里出现 heart 标记」的少数模块。
        //    曾经这里遍历 webpackReq.m 执行全部模块工厂，会把背包/画板等面板提前实例化，
        //    循环依赖被错误截断后宿主渲染抛 React error #130。
        if (!core) {
            const now = Date.now();
            if (!firstHeartMiss) firstHeartMiss = now;
            if (now - firstHeartMiss >= HEART_PROBE_DELAY && now - lastHeartProbe >= HEART_PROBE_INTERVAL) {
                lastHeartProbe = now;
                core = probeFactories(webpackReq, {
                    sourceMatch: source => source.includes("heart.core") || source.includes("heart:"),
                    visit: pickHeart,
                });
            }
        }
        if (!core) return false;
        log("heart 已获取");
        setHeart(core);
        return true;
    }

    async reloadToolbox() {
        const workspace = await getWorkspace();
        (await getElement(".ToolboxManagerButton_toolboxManagerBtn__9DvYr")).style.height = "0";
        Object.keys(exts).forEach(id => {
            workspace.toolbox_.children_.find(e => e.name_ == "ext_" + id)?.dispose();
            if (!exts[id]?._toolboxXmls) return;
            const iconSize = "36px";
            const blocks = exts[id]?._toolboxXmls;
            const node = {
                name: "ext_" + id,
                color: exts[id]?.color,
                blocks,
            };
            if (isTurboWarpExt(id)) {
                // TurboWarp 扩展：不使用图标，显示扩展名文字
                node.text = exts[id]?.title;
            } else {
                node.icon = { html: `<img src="${exts[id]?.icon?.normal}" draggable="false" style="height:${iconSize};width:${iconSize};">` };
            }
            workspace.toolbox_.add(workspace.toolbox_.new_node(node));
        });
    }

    async addMenuButton(text) {
        const headerBar = await getElement("#HEADER_BAR");
        let menu;
        for (const m of headerBar.querySelectorAll("#HEADER_BAR > div > div > div > ul")) {
            if (m.innerText.includes("关于KittenN")) {
                menu = m;
                break;
            }
        }
        if (!menu) return undefined;
        menu.style.maxHeight = "none";
        const button = document.createElement("li");
        button.className = "ant-menu-item Menu_icon__ur9Tk cuel-ext-import-btn";
        button.innerHTML = `<i class="IconFont_wrapper__FPeRA ant-menu-item-icon"><svg version="1.1" width="19" height="19" viewBox="0.00 0.00 1024 1024"><path d="M661.504 873.408h127.168a37.376 37.376 0 0 0 37.376-37.44V561.792c-79.104 0-131.264-33.216-164.48-99.584C628.224 528.64 578.368 561.792 512 561.792c-66.432 0-116.288-33.216-149.504-99.584-33.28 66.368-91.136 99.584-170.56 99.584v274.176c0 20.672 16.768 37.44 37.376 37.44h133.12V711.04c0-41.216 33.536-74.688 74.816-74.688h149.504c41.28 0 74.752 33.472 74.752 74.688v162.304z m-74.752 0v-124.928a37.376 37.376 0 0 0-37.376-37.376H474.624a37.376 37.376 0 0 0-37.376 37.376v124.928h149.504zM812.032 64c49.6 0 91.648 36.416 98.688 85.44l48.256 237.632c2.56 17.792 0.256 35.904-6.656 52.48-12.352 29.44-26.304 53.632-42.048 72.448h0.448v348.416A99.52 99.52 0 0 1 811.072 960H212.928c-55.04 0-99.648-44.544-99.648-99.584V512h0.448c-15.744-18.816-29.696-42.944-42.048-72.448a99.456 99.456 0 0 1-6.656-52.48l49.28-237.632A99.648 99.648 0 0 1 212.864 64h599.104z m-39.04 101.12H253.696c-24.512 0-45.44 17.92-49.216 42.112l-28.096 181.056c-3.392 21.632 4.48 43.52 20.8 58.112a53.44 53.44 0 0 0 58.048 8.768l1.6-0.768c21.888-10.112 40.512-26.24 53.632-46.464l17.92-27.584a41.728 41.728 0 0 1 69.632-0.64l8.64 12.8c17.6 26.112 40 48.64 65.984 66.56 23.936 16.384 55.232 17.088 79.872 1.728l2.752-1.792a212.032 212.032 0 0 0 69.568-70.72l5.12-8.576a37.184 37.184 0 0 1 63.488-0.448l20.928 33.728c13.824 22.4 35.584 38.72 60.928 45.824 23.04 6.4 47.36-4.032 58.496-25.152l2.112-3.968c13.76-25.984 18.176-55.936 12.672-84.8l-26.688-139.392a49.792 49.792 0 0 0-48.896-40.384z" fill-rule="evenodd" fill="#51628C" fill-opacity="1.00"></path></svg></i><span class="ant-menu-title-content">${text}</span>`;
        menu.appendChild(button);
        return button;
    }

    /**
     * 处理 KN 特有的 XHR 拦截：保存 .bcmkn、加载解密 .bcmkn。
     * 通过 ctx 注入共享的 work-data 函数，避免与 features 产生循环依赖。
     * @returns {"handled"|undefined} "handled" 表示已接管发送，调用方应跳过默认 send
     */
    interceptXhr({ url, body, originalSend, thisArg, xhr, modifyWorkData, processResponseText, error, knNewToast }) {
        // 保存
        if (url === "https://upload.qiniup.com" && body instanceof FormData && body.has("file")) {
            const file = body.get("file");
            if ((file && file.type === "bcmkn") || file.name.endsWith(".bcmkn")) {
                const reader = new FileReader();
                reader.onload = e => {
                    try {
                        const oldJson = modifyWorkData(JSON.parse(e.target.result));
                        const newContent = JSON.stringify(oldJson);
                        const newFile = new File([newContent], file.name, {
                            type: file.type || "bcmkn",
                            lastModified: Date.now(),
                        });
                        const newFormData = new FormData();
                        for (const [key, value] of body.entries()) {
                            if (key === "file") newFormData.append(key, newFile);
                            else newFormData.append(key, value);
                        }
                        originalSend.call(thisArg, newFormData);
                    } catch (err) {
                        error("修改作品数据失败：", err);
                        originalSend.call(thisArg, body);
                    }
                };
                reader.readAsText(file);
                return "handled";
            }
        }
        // 加载加密作品
        if (url && typeof url === "string" && url.startsWith("https://creation.bcmcdn.com/") && url.endsWith(".bcmkn")) {
            log("拦截加密作品", url, xhr);
            xhr.addEventListener("load", async () => {
                try {
                    const workObject = JSON.parse(xhr.responseText);
                    processResponseText(JSON.stringify(workObject));
                } catch (_) {
                    const BCMKN_SALT = new Uint8Array(Array.from({ length: 31 }, (_, i) => i));
                    async function deriveAesKey() {
                        const hashBuffer = await crypto.subtle.digest("SHA-256", BCMKN_SALT);
                        return crypto.subtle.importKey("raw", hashBuffer, "AES-GCM", false, ["decrypt"]);
                    }
                    async function decryptBCMKN(encryptedContent) {
                        const content = encryptedContent.trim();
                        const reversed = content.split("").reverse().join("");
                        const fullData = (function (string) {
                            const binary = Base64.atob(string);
                            const bytes = new Uint8Array(binary.length);
                            for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
                            return bytes;
                        })(reversed);
                        if (fullData.length < 13) throw new Error(`数据太短 (${fullData.length} 字节)`);
                        const iv = fullData.slice(0, 12);
                        const ciphertext = fullData.slice(12);
                        const key = await deriveAesKey();
                        const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
                        return new TextDecoder().decode(decrypted).trim();
                    }
                    try {
                        const decryptedJsonText = await decryptBCMKN(xhr.responseText);
                        log("Player 解密成功");
                        processResponseText(decryptedJsonText);
                        knNewToast("作品数据解码成功", "icn_success");
                    } catch (e) {
                        knNewToast("作品数据解码失败", "icn_error");
                        String(e).split("\n").forEach(text => knNewToast(text, "icn_error"));
                        error("Player 作品数据解码失败", e);
                    }
                }
            });
        }
        return undefined;
    }

    applyFix() {
        // 修复下拉框显示错误（规则见 ui/styles.js 的 fixes 块）
        ensureStyles("fixes");
        // 修复文本积木填充色
        setInterval(() => {
            document.querySelectorAll('g.blocklyDraggable > g.text > path.blocklyPath[fill="rgba(0, 0, 0, 1)"],g.blocklyDraggable > g.math_number > path.blocklyPath[fill="rgba(0, 0, 0, 1)"]').forEach(ele => ele.setAttribute("fill", ele.getAttribute("stroke")));
        }, 1000);
    }

    getStageTarget(entityId) {
        return knStore.stageUtils.getStageTarget(entityId);
    }

    autoRun() {
        // KN 编辑器：优先调用宿主运行入口 handleRunnerClick(true)，找不到时回退舞台运行按钮
        const pickRunner = exportsValue => {
            if (!exportsValue || (typeof exportsValue !== "object" && typeof exportsValue !== "function")) return undefined;
            return typeof exportsValue.handleRunnerClick === "function" ? exportsValue.handleRunnerClick : undefined;
        };
        if (webpackReq) {
            const cached = scanCachedModules(webpackReq, pickRunner);
            if (cached) {
                cached(true);
                return true;
            }
            const probed = probeFactories(webpackReq, {
                sourceMatch: source => source.includes("handleRunnerClick"),
                visit: pickRunner,
            });
            if (probed) {
                probed(true);
                return true;
            }
        }
        return clickFirstSelector(["#btn_trigger", "#playerStart", ".CUI-player-cover-play-btn"]);
    }
}

export const kn = new KnAdapter();
