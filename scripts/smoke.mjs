import fs from "node:fs";
import vm from "node:vm";

// 轻量冒烟：在 mock DOM 环境下执行 dev 产物，验证「模块加载阶段」不抛错。
// 只覆盖顶层副作用（vendor 挂载 / globals / utils / expose / welcome log），
// 不进入 main()（main 依赖真实 Nemo 运行时，属于真机验证范围）。

const code = fs.readFileSync("dist/CUELoader.user.js", "utf8");

const mockEl = () => ({
    style: {},
    children: [],
    childNodes: [],
    setAttribute() {},
    getAttribute() {
        return null;
    },
    appendChild() {},
    insertAdjacentHTML() {},
    remove() {},
    addEventListener() {},
    querySelector() {
        return null;
    },
    querySelectorAll() {
        return [];
    },
    createTreeWalker() {
        return { nextNode: () => null, previousNode: () => null, currentNode: null };
    },
    createNodeIterator() {
        return { nextNode: () => null };
    },
    getBoundingClientRect() {
        return { x: 0, y: 0 };
    },
    textContent: "",
    innerHTML: "",
    innerText: "",
});

const sandbox = {
    console,
    document: {
        readyState: "loading",
        title: "",
        cookie: "",
        body: mockEl(),
        head: mockEl(),
        createElement() {
            return mockEl();
        },
        createElementNS() {
            return mockEl();
        },
        getElementById() {
            return null;
        },
        querySelector() {
            return null;
        },
        querySelectorAll() {
            return [];
        },
        createTreeWalker() {
            return { nextNode: () => null, previousNode: () => null, currentNode: null };
        },
        addEventListener() {},
    },
    location: {
        host: "kn.codemao.cn",
        hostname: "kn.codemao.cn",
        pathname: "/editor",
        search: "",
        href: "",
    },
    navigator: { userAgent: "Mozilla/5.0 (smoke)" },
    URLSearchParams,
    DOMParser: class {
        parseFromString() {
            return mockEl();
        }
    },
    XMLHttpRequest: class {},
    WebSocket: class {},
    localStorage: {
        getItem() {
            return null;
        },
        setItem() {},
        removeItem() {},
    },
    requestAnimationFrame: (cb) => setTimeout(cb, 0),
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    MutationObserver: class {
        observe() {}
    },
    confirm: () => true,
    crypto: {
        subtle: {
            digest: async () => new ArrayBuffer(32),
            importKey: async () => ({}),
            decrypt: async () => new ArrayBuffer(0),
        },
    },
    TextDecoder,
    TextEncoder,
    fetch: async () => {
        throw new Error("no fetch in smoke");
    },
    FileReader: class {},
    File: class {},
    FormData: class {
        entries() {
            return [];
        }
        get() {
            return null;
        }
        has() {
            return false;
        }
    },
    AbortController: class {
        abort() {}
    },
};

// mdui 顶层会检测大量 DOM 类型，批量补齐 mock，避免逐个报错
for (const name of [
    "Document", "HTMLDocument", "Window", "Node", "Element", "HTMLElement",
    "HTMLUnknownElement", "SVGElement", "SVGSVGElement", "CharacterData",
    "Comment", "Text", "DocumentFragment", "ShadowRoot", "DocumentType", "Attr",
    "CustomEvent", "Event", "MouseEvent", "KeyboardEvent", "PointerEvent",
    "TouchEvent", "InputEvent", "FocusEvent", "UIEvent", "WheelEvent",
    "CSSStyleSheet", "CSSStyleRule", "Range", "Selection", "DOMParser",
]) {
    if (!(name in sandbox)) sandbox[name] = class {};
}
sandbox.customElements = {
    define() {},
    get() {
        return null;
    },
    whenDefined: async () => {},
};
sandbox.getComputedStyle = () => ({ getPropertyValue: () => "" });
sandbox.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
sandbox.document.documentElement = mockEl();
sandbox.document.createDocumentFragment = () => mockEl();
sandbox.document.createEvent = () => ({ initEvent() {} });
sandbox.screen = {};
sandbox.history = { pushState() {}, replaceState() {} };

// 让 window / self 指向 sandbox 自身，供 `window.xxx =` 与 vendor UMD 使用。
sandbox.window = sandbox;
sandbox.self = sandbox;

vm.createContext(sandbox);
try {
    vm.runInContext(code, sandbox, { timeout: 3000 });
    console.log("冒烟通过：模块加载阶段无异常，Base64=%s mdui=%s _t=%s",
        typeof sandbox.Base64, typeof sandbox.mdui, typeof sandbox._t);
} catch (e) {
    console.error("冒烟失败：", e.message);
    console.error((e.stack || "").split("\n").slice(0, 6).join("\n"));
    process.exit(1);
}
