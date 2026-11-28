import { log, error, htmlEncode, storage, getElement, addStyle } from "../core/utils.js";
import { knNewToast } from "./toast.js";
import { adapter } from "../adapters/index.js";
import { installExt } from "../features/install.js";

    async function extShop() {
        document.body.insertAdjacentHTML(
            "beforeend",
            `<mdui-dialog fullscreen class="extension-shop" style="z-index: 2398;display: none;">
    <mdui-circular-progress class="extension-shop-loading"
      style="position:absolute;top:calc(50% - 20px);left:calc(50% - 20px);z-index: 2399;display:none" max="1"></mdui-circular-progress>
    <mdui-top-app-bar slot="header" style="padding:15px;position: absolute;left: 80px;" variant="small">
      <mdui-button-icon icon="extension" type="button" variant="standard"></mdui-button-icon>
      <mdui-top-app-bar-title>扩展商城</mdui-top-app-bar-title>
      <mdui-button-icon icon="close" class="extension-shop-close-btn" type="button" variant="standard"></mdui-button-icon>
    </mdui-top-app-bar>
    <mdui-navigation-rail value="local" style="position: absolute;top: 0;left: 0;" placement="left" alignment="start">
      <mdui-navigation-rail-item icon="cloud_download" value="gitee">Gitee</mdui-navigation-rail-item>
      <mdui-navigation-rail-item icon="shopping_cart" value="knmk">KN插件市场</mdui-navigation-rail-item>
      <mdui-navigation-rail-item icon="insert_drive_file" value="local" active>本地</mdui-navigation-rail-item>
    </mdui-navigation-rail>
    <div class="extension-shop-cards"
      style="position:absolute;top:64px;left:100px;overflow-y:auto;max-height:calc(100vh - 120px);width:calc(100vw - 120px);">
    </div>
    <mdui-button class="extension-shop-ok-btn" style="position:absolute;bottom:25px;right:25px">下载</mdui-button>
  </mdui-dialog>
`,
        );
        const btnText = "扩展商城";
        const extShopBtn = await adapter.addMenuButton(btnText);
        if (!extShopBtn) {
            error("无法添加扩展商城按钮");
            return;
        }
        const dialog = document.querySelector(".extension-shop");
        const cards = document.querySelector(".extension-shop-cards");
        const closeButton = dialog.querySelector(".extension-shop-close-btn");
        const okButton = dialog.querySelector(".extension-shop-ok-btn");
        const nav = dialog.querySelector("mdui-navigation-rail");
        const disabled = [];
        const pageLoading = {
            gitee: false,
            knmk: false,
            local: false,
        };
        let allCards = [];
        function createCard(cardData, disable = false) {
            const card = document.createElement("mdui-card");
            card.classList.add("extension-shop-card-" + cardData.id);
            card.setAttribute("data-page", cardData.page); // 添加页面标识
            card.setAttribute("clickable", "");
            if (disable) card.setAttribute("disabled", "");
            else
                card.addEventListener("click", function () {
                    this.childNodes[3].click();
                });
            card.style.width = "max(24vw, 250px)";
            card.style.height = "max(24vh, 150px)";
            card.style.padding = "15px";
            card.style.margin = "8px";
            card.innerHTML = `<h3 style="margin:5px 0">${cardData.title}</h3><p style="font-size:1rem">${cardData.content}</p>
        <mdui-checkbox style="position:absolute;bottom:5px;right:5px" onclick="this.click()" ${disable ? "disabled checked" : ""}
        ${cardData.checked ? "checked" : ""}></mdui-checkbox>`;
            return card;
        }
        function initializeCards() {
            cards.innerHTML = "";
            allCards.forEach(cardData => {
                const card = createCard(cardData, disabled.includes(cardData.id));
                cards.appendChild(card);
            });
        }
        async function loadGiteeExt() {
            pageLoading.gitee = true;
            const cloudExts = (await (await fetch("https://cue-p.pages.dev/gitee-proxy/gitee.com/oldsquaw/cue-ext-shop/raw/master/meta.json")).json()).exts;
            cloudExts.forEach(ext => {
                allCards.push({
                    id: `GITEE__${ext.type}`,
                    title: htmlEncode(ext.name),
                    content: `作者：${htmlEncode(ext.author)}<br>标签：${htmlEncode(ext.tags.join(","))}<br>${htmlEncode(ext.desc)}`,
                    page: "gitee",
                    url: ext.url || `https://cue-p.pages.dev/gitee-proxy/gitee.com/oldsquaw/cue-ext-shop/raw/master/exts/${ext.name}.cue.js`,
                });
            });
            initializeCards();
            pageLoading.gitee = false;
        }
        loadGiteeExt();
        async function loadKnmkExt() {
            pageLoading.knmk = true;
            const data = await (await fetch("https://code.pgrm.run/app/api/knmk?page=1")).json();
            const ces = data.plugins;
            if (data.total_pages > 1)
                for (let i = 2; i <= data.total_pages; i++) {
                    const data = await (await fetch(`https://code.pgrm.run/app/api/knmk?page=${i}`)).json();
                    ces.concat(data.plugins);
                }
            for (const ext of ces) {
                const desc = await (await fetch(`https://code.pgrm.run/app/api/knmk/dt?id=${ext.id}`)).text();
                allCards.push({
                    id: `KNMK__${ext.id}`,
                    title: htmlEncode(ext.name),
                    content: `评分：${ext.rating}<br>作者：${htmlEncode(ext.author)}<br>标签：${htmlEncode(ext.tags.join(","))}<br>${htmlEncode(desc)}`,
                    page: "knmk",
                    url: ext.download_url.startsWith("http") ? ext.download_url : `https://code.pgrm.run/mk/kn/download/${ext.id}`,
                });
            }
            initializeCards();
            pageLoading.knmk = false;
        }
        // loadKnmkExt();
        extShopBtn.addEventListener("click", async () => {
            const downloaded = storage.get("downloadedExts") || [];
            function getName(filename) {
                const match = filename.match(/\[([^\]]+)\]/);
                return match ? match[1] : "";
            }
            function setLoading(type) {
                document.querySelector(".extension-shop-loading").style.display = type ? "block" : "none";
            }
            function getCard(id) {
                return document.querySelector(".extension-shop-card-" + id);
            }
            function showPageCards(page) {
                setLoading(pageLoading[page]);
                const allCards = document.querySelectorAll('[class^="extension-shop-card-"]');
                allCards.forEach(card => {
                    card.style.display = "none";
                });
                const pageCards = document.querySelectorAll(`[data-page="${page}"]`);
                pageCards.forEach(card => {
                    card.style.display = "";
                });
            }
            function reloadLocalExt() {
                allCards = allCards.filter(card => card.page !== "local");
                allCards = allCards.concat(downloaded);
                initializeCards();
            }
            reloadLocalExt();
            // 使用 AbortController 管理一次性监听器，避免冲突
            const controller = new AbortController();
            const { signal } = controller;

            return new Promise(resolve => {
                nav.addEventListener(
                    "change",
                    () => {
                        showPageCards(nav.value);
                        okButton.innerText = nav.value === "local" ? "安装" : "下载/更新";
                    },
                    { signal },
                );
                closeButton.addEventListener(
                    "click",
                    () => {
                        cleanup();
                        resolve(null);
                    },
                    { signal },
                );
                okButton.addEventListener(
                    "click",
                    () => {
                        const selected = [];
                        allCards.forEach(({ id }) => {
                            const card = getCard(id);
                            if (card && !card.disabled && card.childNodes[3].checked) {
                                selected.push(id);
                            }
                        });
                        if (nav.value === "gitee" || nav.value === "knmk") {
                            const sourceName = {
                                gitee: "Gitee",
                                knmk: "KN插件市场",
                            };
                            selected.forEach(type => {
                                const ext = Object.assign(
                                    {},
                                    allCards.find(card => card.id === type && card.page === nav.value),
                                );
                                if (ext)
                                    (async () => {
                                        log(ext);
                                        ext.content = `来源：${sourceName[nav.value]}<br>${ext.content}`;
                                        mdui.snackbar({ message: `开始下载/更新[${ext.title}]...` });
                                        const code = await (await fetch(ext.url)).text();
                                        storage.set(`extFile_${ext.id}`, code);
                                        const i = downloaded.findIndex(ext => ext.id === type);
                                        ext.page = "local";
                                        ext.id = `LOCAL__${ext.id}`;
                                        if (i === -1) downloaded.push(ext);
                                        else downloaded[i] = ext;
                                        storage.set("downloadedExts", downloaded);
                                        reloadLocalExt();
                                        showPageCards(nav.value);
                                        if (i === -1) mdui.snackbar({ message: `[${ext.title}]下载完成！` });
                                        else mdui.snackbar({ message: `[${ext.title}]更新完成！` });
                                    })();
                            });
                        }
                        if (nav.value === "local") {
                            selected.forEach(type => {
                                type = type.slice(7);
                                installExt(storage.get(`extFile_${type}`));
                            });
                            cleanup();
                        }
                        resolve(null);
                    },
                    { signal },
                );

                // 初始化并打开对话框
                showPageCards("local");
                dialog.open = true;

                // 清理函数：关闭对话框并终止所有监听
                const cleanup = () => {
                    dialog.open = false;
                    controller.abort(); // 移除所有通过 signal 添加的监听器
                };
            });
        });
    }
export { extShop };
