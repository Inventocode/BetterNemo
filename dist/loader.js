// AUTO-GENERATED from bn/loader/ — 请修改 bn/ 下的源码后重新 npm run build

(() => {
  // bn/loader/hooks.js
  function hook(id, name, getThis = false) {
    var ready = false;
    var map = /* @__PURE__ */ new Map();
    var proxy = {
      configurable: true,
      get: function() {
        return map.get(this);
      },
      set: function(value) {
        map.set(this, value);
        if (!getThis) window[name] = value;
        else window[name] = this;
        ready = true;
        return void 0;
      }
    };
    Object.defineProperty(Object.prototype, id, proxy);
  }
  function installHooks() {
    hook("./src/webview/runtime/index.ts", "HookRuntime");
    hook("./src/common/redux/index.ts", "HookRedux");
    hook("./node_modules/@crc/stage/build/core/actors/brush.js", "HookBrush");
    hook("./node_modules/@crc/stage/build/core/utils/index.js", "HookUtils");
    hook("./node_modules/@crc/blink/dist/core/di/index.js", "HookDi");
    hook("./node_modules/@crc/blink/dist/blocks/defs.js", "HookBlocksDefs");
    hook("./node_modules/@crc/stage/build/core/scenes/scene.js", "HookScene");
    hook("./src/i18n/zh_CN.ts", "HookMsgZhCN");
    hook("./src/webview/bridge/index.ts", "HookBridge");
    hook("./src/webview/bridge/messages.ts", "HookBridgeMsg");
    hook("./node_modules/@crc/heart/build/opti/compiler.js", "HookOptiCompiler");
    hook("./node_modules/@crc/stage/build/core/physics/actor_body.js", "HookActorBody");
    hook("./node_modules/dsbridge/index.js", "HookDsbridge");
    hook("./node_modules/@crc/blink/dist/core/singletons/theme.js", "HookTheme");
    hook("./src/i18n/index.ts", "HookI18n");
  }

  // bn/loader/bridge.js
  var bridge = {
    WORK_EXT_DATA: null,
    _callbacks: {
      workExtDataLoaded: []
    },
    _eventType: {
      workExtDataLoaded: "switch"
    },
    on: function(event, callback) {
      this._callbacks[event].push(callback);
    },
    emit: function(event) {
      for (const callback of this._callbacks[event]) {
        callback();
      }
    }
  };

  // bn/loader/env.js
  var PLAYER = new URLSearchParams(window.location.search).get("player");
  var IS_BN_APP = new URLSearchParams(window.location.search).get("is_bn_app");
  function isPhoneTestEnv() {
    if (PLAYER) return false;
    return !navigator.userAgent.includes("__TEST_ENV__") && BetterNemoVersion === "999999.99";
  }
  function isPCTestEnv() {
    return navigator.userAgent.includes("__TEST_ENV__") && BetterNemoVersion === "999999.99";
  }
  function isCloudflareEnv() {
    return window.location.hostname == "bn-p.pages.dev";
  }
  var WS_DEBUG_SERVER = "ws://192.168.1.6:1234";
  var HTTP_DEBUG_SERVER = "http://192.168.1.6:8080";

  // bn/loader/loading.js
  function initLoading() {
    if (!PLAYER) return;
    (async function() {
      while (!document["body"]) await new Promise((resolve) => setTimeout(resolve, 100));
      document.body.insertAdjacentHTML("afterbegin", `<div class="loader-mask"><div class="loader">${'<div class="text"><span>Better Nemo</span></div>'.repeat(9)}<div class="line"></div></div></div>`);
    })();
  }
  function hideLoader() {
    if (!document.querySelector(".loader-mask")) return;
    document.querySelector(".loader-mask").style.display = "none";
  }
  function setLoaderInfo(info, id = 1) {
    if (id == 1) document.title = info;
    if (!document.querySelector(".loader")) return;
    if (!document.querySelector(`.loader > .info.info-${id}`)) document.querySelector(".loader").insertAdjacentHTML("beforeend", `<div class="info info-${id}" style="top:calc(50% + ${20 + id * 20}px)"><span>${info}</span></div>`);
    document.querySelector(`.loader > .info.info-${id}`).innerHTML = `<span>${info}</span>`;
  }

  // bn/loader/debug.js
  var debugServer = { send: () => {
  } };
  function startDebugServer() {
    if (!isPhoneTestEnv()) return;
    function reconnect() {
      console.log("重连");
      const ws = new WebSocket(WS_DEBUG_SERVER);
      debugServer.send = (...args) => ws.send(...args);
      ws.onclose = reconnect;
      ws.onopen = () => ws.send('{"type":"WS","data":["已连接"]}');
    }
    reconnect();
    (function() {
      "use strict";
      if (window.__consoleForwarded) return;
      window.__consoleForwarded = true;
      const originals = {};
      ["log", "info", "debug", "warn", "error", "trace"].forEach(function(level) {
        originals[level] = console[level] ? console[level].bind(console) : null;
      });
      window.__originConsoleLog = originals.log;
      let sending = false;
      function serialize(value) {
        const seen = /* @__PURE__ */ new WeakSet();
        try {
          return JSON.stringify(value, function(key, val) {
            if (typeof val === "object" && val !== null) {
              if (seen.has(val)) return "[Circular]";
              seen.add(val);
            }
            if (typeof val === "function") return "[Function " + (val.name || "anonymous") + "]";
            if (typeof val === "bigint") return val.toString() + "n";
            if (val instanceof Error) {
              return { name: val.name, message: val.message, stack: val.stack };
            }
            return val;
          });
        } catch (e) {
          try {
            return String(value);
          } catch (_) {
            return "[Unserializable]";
          }
        }
      }
      function format(args) {
        return Array.prototype.map.call(args, function(a) {
          if (typeof a === "string") return a;
          if (a instanceof Error) return a.stack || a.name + ": " + a.message;
          return serialize(a);
        });
      }
      function forward(type, args) {
        if (sending) return;
        let payload;
        try {
          payload = JSON.stringify({ type, data: format(args) });
        } catch (e) {
          payload = JSON.stringify({ type, data: ["[序列化失败]"] });
        }
        sending = true;
        try {
          if (typeof debugServer !== "undefined" && debugServer && typeof debugServer.send === "function") {
            debugServer.send(payload);
          }
        } catch (e) {
        } finally {
          sending = false;
        }
      }
      ["log", "info", "debug", "warn", "error", "trace"].forEach(function(level) {
        if (!originals[level]) return;
        console[level] = function() {
          forward(level, arguments);
          return originals[level].apply(null, arguments);
        };
      });
      window.addEventListener("error", function(e) {
        forward("error", [e.message, e.filename + ":" + e.lineno + ":" + e.colno, e.error]);
      });
      window.addEventListener("unhandledrejection", function(e) {
        forward("error", ["Unhandled Promise Rejection", e.reason]);
      });
    })();
  }

  // bn/loader/io.js
  function loadScript(src) {
    if (isPhoneTestEnv()) src = `${HTTP_DEBUG_SERVER}/${src}`;
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
  function loadStyle(src) {
    if (isPhoneTestEnv()) src = `${HTTP_DEBUG_SERVER}/${src}`;
    return new Promise((resolve, reject) => {
      const style = document.createElement("link");
      style.rel = "stylesheet";
      style.type = "text/css";
      style.classList.add("bn-theme");
      style.href = src;
      style.onload = resolve;
      style.onerror = reject;
      document.head.appendChild(style);
    });
  }
  function getBrowserVersion() {
    return parseInt(new UAParser().getResult().browser.version);
  }

  // bn/loader/pctest.js
  function initPCTestHide() {
    if (!PLAYER && isPCTestEnv()) {
      setInterval(() => {
        if (document.querySelector("#theatre_container")) {
          document.querySelector("#theatre_container").style.display = "none";
        }
      }, 100);
    }
  }

  // bn/loader/droidnet.js
  var EventEmitter = class {
    constructor() {
      this._listeners = {};
    }
    on(event, fn) {
      (this._listeners[event] = this._listeners[event] || []).push(fn);
      return this;
    }
    off(event, fn) {
      const list = this._listeners[event];
      if (list) this._listeners[event] = list.filter((cb) => cb !== fn);
      return this;
    }
    emit(event, ...args) {
      (this._listeners[event] || []).forEach((fn) => fn(...args));
    }
  };
  var DroidNetClient = class {
    constructor({ baseUrl = "http://127.0.0.1:1145", token } = {}) {
      this.baseUrl = baseUrl.replace(/\/+$/, "");
      this.token = token;
    }
    async _request(method, path, body, rawResponse = false) {
      const url = `${this.baseUrl}${path}`;
      const headers = {};
      if (this.token) {
        headers["Authorization"] = `Bearer ${this.token}`;
      }
      if (body !== void 0 && !(body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
      }
      const options = { method, headers };
      if (body !== void 0) {
        options.body = body instanceof FormData ? body : JSON.stringify(body);
      }
      const res = await fetch(url, options);
      if (rawResponse) return res;
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Request failed");
      return json.data;
    }
    async ping() {
      return this._request("GET", "/api/ping");
    }
    async auth() {
      return this._request("GET", "/api/auth");
    }
    fs = { list: async (path) => this._request("GET", `/api/fs/list?path=${encodeURIComponent(path)}`), read: async (path) => {
      const res = await this._request("GET", `/api/fs/read?path=${encodeURIComponent(path)}`, void 0, true);
      return res.arrayBuffer();
    }, info: async (path) => this._request("GET", `/api/fs/info?path=${encodeURIComponent(path)}`), write: async (path, content) => this._request("POST", "/api/fs/write", { path, content }), create: async (path, isDir) => this._request("POST", "/api/fs/create", { path, isDir }), copy: async (src, dst) => this._request("POST", "/api/fs/copy", { src, dst }), move: async (src, dst) => this._request("POST", "/api/fs/move", { src, dst }), rename: async (path, newName) => this._request("POST", "/api/fs/rename", { path, newName }), delete: async (path) => this._request("DELETE", `/api/fs/delete?path=${encodeURIComponent(path)}`) };
    hw = { gamepads: async () => this._request("GET", "/api/hw/gamepads"), audio: { getVolume: async (stream = "music") => this._request("GET", `/api/hw/audio/volume?stream=${stream}`), setVolume: async (stream = "music", percent) => this._request("POST", "/api/hw/audio/volume", { stream, percent }), play: async (base64, { sampleRate = 44100, channelConfig = 12, encoding = 2, leftVolume = 1, rightVolume = 1 } = {}) => this._request("POST", "/api/hw/audio/play", { base64, sampleRate, channelConfig, encoding, leftVolume, rightVolume }), stop: async () => this._request("POST", "/api/hw/audio/stop") }, cameras: async () => this._request("GET", "/api/hw/cameras"), info: async () => this._request("GET", "/api/hw/info"), apps: async () => this._request("GET", "/api/hw/apps") };
    sys = { status: async () => this._request("GET", "/api/sys/status"), permissions: async () => this._request("GET", "/api/sys/permissions"), requestPermission: async (type) => this._request("POST", "/api/sys/permission", { type }), intent: async (action, uri, packageName = "") => this._request("POST", "/api/sys/intent", { action, uri, packageName }), launch: async (packageName) => this._request("POST", "/api/sys/launch", { packageName }) };
    _buildWsUrl(path) {
      const url = new URL(path, this.baseUrl.replace(/^http/, "ws"));
      if (this.token) url.searchParams.set("token", this.token);
      return url.toString();
    }
    connectGamepad() {
      const ws = new WebSocket(this._buildWsUrl("/ws/gamepad"));
      const stream = new GamepadStream(ws);
      return stream;
    }
    connectMic() {
      const ws = new WebSocket(this._buildWsUrl("/ws/mic"));
      ws.binaryType = "arraybuffer";
      const stream = new BinaryStream(ws);
      return stream;
    }
    connectCamera() {
      const ws = new WebSocket(this._buildWsUrl("/ws/camera"));
      ws.binaryType = "arraybuffer";
      const stream = new BinaryStream(ws);
      return stream;
    }
  };
  var dnc = new DroidNetClient({ baseUrl: "http://127.0.0.1:1145" });

  // bn/loader/util.js
  function extensionMgrLog(...msg) {
    console.log(`%c BetterNemo %c %c 扩展管理 %c ${msg.join(" ")}`, "border-radius:5px;padding:2px;font-weight:bold;background: #20A5C4;color:white;", "", "border-radius:5px;padding:2px;font-weight:bold;background: #20A5C4;color:white;", "");
  }
  function extensionMgrError(...msg) {
    console.log(`%c BetterNemo %c %c 扩展管理 %c ${msg.join(" ")}`, "border-radius:5px;padding:2px;font-weight:bold;background: #ff0000;color:white;", "", "border-radius:5px;padding:2px;font-weight:bold;background: #ff0000;color:white;", "");
  }
  function get_run_mgr() {
    if (!window["HookRuntime"]) return;
    return HookRuntime.exports.get_webview_runtime().heart.runtime_manager.run_mgr;
  }

  // bn/loader/index.js
  console.log(
    "\n%c  Welcome to ❤ BetterNemo - " + BetterNemoVersion + " ❤ for Nemo o(*￣▽￣*)ブ  %c \n\n",
    "border-radius: 5px; padding: 2px; font-weight: bold;background-color: #20A5C4; font-size: 16px; color: white;",
    ""
  );
  installHooks();
  window.BN_CUEL_BRIDGE = bridge;
  initLoading();
  startDebugServer();
  loadStyle("style.css");
  initPCTestHide();
  Object.assign(window, {
    hook,
    get_run_mgr,
    loadScript,
    loadStyle,
    hideLoader,
    setLoaderInfo,
    isPhoneTestEnv,
    isPCTestEnv,
    isCloudflareEnv,
    extensionMgrLog,
    extensionMgrError,
    EventEmitter,
    DroidNetClient,
    dnc,
    getBrowserVersion,
    debugServer,
    WS_DEBUG_SERVER,
    HTTP_DEBUG_SERVER
  });
  (async () => {
    window.__DEBUG__ = false;
    setLoaderInfo("加载BN核心");
    await loadScript("dist/utils.js");
    setLoaderInfo("加载CUELoader...");
    await loadScript("dist/CUELoader.user.js");
    setLoaderInfo("加载Nemo核心...");
    if (isCloudflareEnv()) loadScript("https://db0l8fnn8oqtof.database.nocode.cn/storage/v1/object/public/wenjian/anonymous/1776601566193_aowalndxrwh.js");
    else if (isPhoneTestEnv() || isPCTestEnv() || PLAYER) loadScript("assets/workspace.bundle.79d6432e01ccdecb492a.js");
    else loadScript("workspace.bundle.79d6432e01ccdecb492a.js");
    setLoaderInfo("资源加载完成！");
    document.title = "BN Player";
  })();
})();
