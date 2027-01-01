import { log, error, htmlEncode, storage } from "../core/utils.js";
import { adapter } from "../adapters/index.js";
import { installExt } from "../features/install.js";

    let openShopImpl = null;

    async function openExtShop() {
        if (openShopImpl) return openShopImpl();
    }

    async function extShop() {
        document.body.insertAdjacentHTML(
            "beforeend",
            `<mdui-dialog fullscreen class="cuel-shop extension-shop">
    <mdui-circular-progress class="cuel-shop__loading extension-shop-loading" max="1"></mdui-circular-progress>
    <mdui-top-app-bar slot="header" class="cuel-shop__bar" variant="small">
      <mdui-button-icon icon="extension" type="button" variant="standard"></mdui-button-icon>
      <mdui-top-app-bar-title>扩展商城</mdui-top-app-bar-title>
      <mdui-button-icon icon="close" class="extension-shop-close-btn" type="button" variant="standard"></mdui-button-icon>
    </mdui-top-app-bar>
    <mdui-navigation-rail class="cuel-shop__rail" value="local" placement="left" alignment="start">
      <mdui-navigation-rail-item icon="cloud_download" value="gitee">Gitee</mdui-navigation-rail-item>
      <mdui-navigation-rail-item icon="shopping_cart" value="knmk">KN插件市场</mdui-navigation-rail-item>
      <mdui-navigation-rail-item icon="language" value="turbowarp">TurboWarp</mdui-navigation-rail-item>
      <mdui-navigation-rail-item icon="insert_drive_file" value="local" active>本地</mdui-navigation-rail-item>
    </mdui-navigation-rail>
    <div class="cuel-shop__cards extension-shop-cards"></div>
    <mdui-button class="cuel-shop__ok extension-shop-ok-btn">下载</mdui-button>
  </mdui-dialog>
`,
        );
        const dialog = document.querySelector(".extension-shop");
        const cards = document.querySelector(".extension-shop-cards");
        const closeButton = dialog.querySelector(".extension-shop-close-btn");
        const okButton = dialog.querySelector(".extension-shop-ok-btn");
        const nav = dialog.querySelector("mdui-navigation-rail");
        const disabled = [];
        const pageLoading = {
            gitee: false,
            knmk: false,
            turbowarp: false,
            local: false,
        };
        let allCards = [];
        function createCard(cardData, disable = false) {
            const card = document.createElement("mdui-card");
            // 卡片 id 类名必须排在 class 首位：showPageCards 用 [class^="extension-shop-card-"] 选中全部卡片
            card.classList.add("extension-shop-card-" + cardData.id, "cuel-shop__card");
            card.setAttribute("data-page", cardData.page); // 添加页面标识
            card.setAttribute("clickable", "");
            if (disable) card.setAttribute("disabled", "");
            else
                card.addEventListener("click", function () {
                    this.childNodes[3].click();
                });
            // childNodes[3] 依赖下面模板里的换行节点，改动会打断点卡片勾选
            card.innerHTML = `<h3>${cardData.title}</h3><p>${cardData.content}</p>
        <mdui-checkbox class="cuel-shop__card-check" onclick="this.click()" ${disable ? "disabled checked" : ""}
        ${cardData.checked ? "checked" : ""}></mdui-checkbox>`;
            return card;
        }
        function initializeCards() {
            cards.innerHTML = "";
            // 各来源异步返回时间不同，重建时按当前页隐藏其它来源，避免串页显示
            const activePage = nav.value;
            allCards.forEach(cardData => {
                const card = createCard(cardData, disabled.includes(cardData.id));
                if (activePage && cardData.page !== activePage) card.classList.add("is-hidden");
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
        async function loadTurboWarpExt() {
            pageLoading.turbowarp = true;
            try {
                const res = await fetch(
                    "https://extensions.turbowarp.org/generated-metadata/extensions-v0.json",
                );
                if (!res.ok) throw new Error("HTTP " + res.status);
                const data = await res.json();
                const list = Array.isArray(data?.extensions) ? data.extensions : [];
                list.forEach(ext => {
                    const slug = String(ext?.slug || "").replace(/^\/+/, "");
                    if (!slug) return;
                    // 元数据自带多语言标题/简介，优先用简体中文
                    const title =
                        ext.nameTranslations?.["zh-cn"] || ext.name || ext.id || slug;
                    const desc =
                        ext.descriptionTranslations?.["zh-cn"] || ext.description || "";
                    const author = (Array.isArray(ext.by) ? ext.by : [])
                        .map(item => (typeof item === "string" ? item : item?.name))
                        .filter(Boolean)
                        .join("、");
                    const idPart = slug.replace(/[^A-Za-z0-9]+/g, "_");
                    allCards.push({
                        id: `TW__${idPart}`,
                        title: htmlEncode(title),
                        content:
                            (author ? `作者：${htmlEncode(author)}<br>` : "") +
                            htmlEncode(desc),
                        page: "turbowarp",
                        url: `https://extensions.turbowarp.org/${slug}.js`,
                    });
                });
                initializeCards();
            } catch (e) {
                error("加载 TurboWarp 扩展列表失败", e);
            } finally {
                pageLoading.turbowarp = false;
            }
        }
        loadTurboWarpExt();
        openShopImpl = async function () {
            const downloaded = storage.get("downloadedExts") || [];
            function getName(filename) {
                const match = filename.match(/\[([^\]]+)\]/);
                return match ? match[1] : "";
            }
            function setLoading(type) {
                document.querySelector(".extension-shop-loading").classList.toggle("is-loading", !!type);
            }
            function getCard(id) {
                return document.querySelector(".extension-shop-card-" + id);
            }
            function showPageCards(page) {
                setLoading(pageLoading[page]);
                const allCards = document.querySelectorAll('[class^="extension-shop-card-"]');
                allCards.forEach(card => card.classList.add("is-hidden"));
                const pageCards = document.querySelectorAll(`[data-page="${page}"]`);
                pageCards.forEach(card => card.classList.remove("is-hidden"));
            }
            function reloadLocalExt() {
                allCards = allCards.filter(card => card.page !== "local");
                allCards = allCards.concat(downloaded);
                initializeCards();
            }
            nav.value = "local";
            okButton.innerText = "安装";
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
                        if (nav.value === "gitee" || nav.value === "knmk" || nav.value === "turbowarp") {
                            const sourceName = {
                                gitee: "Gitee",
                                knmk: "KN插件市场",
                                turbowarp: "TurboWarp",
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
                                        try {
                                            const res = await fetch(ext.url);
                                            if (!res.ok) throw new Error("HTTP " + res.status);
                                            const code = await res.text();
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
                                        } catch (e) {
                                            error("下载扩展失败", e);
                                            mdui.snackbar({ message: `[${ext.title}]下载失败：${e.message || e}` });
                                        }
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
                dialog.classList.add("is-open");
                dialog.open = true;

                // 清理函数：关闭对话框并终止所有监听
                const cleanup = () => {
                    dialog.open = false;
                    controller.abort(); // 移除所有通过 signal 添加的监听器
                };
            });
        }
        const btnText = "扩展商城";
        const extShopBtn = await adapter.addMenuButton(btnText);
        if (extShopBtn) extShopBtn.addEventListener("click", openExtShop);
        else error("无法添加扩展商城按钮");
        return extShopBtn;
    }
export { extShop, openExtShop };
