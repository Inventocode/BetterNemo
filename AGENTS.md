# AGENTS.md

本文件为在此仓库工作的 AI 编码助手（以及新成员）提供项目上下文与协作约定。

## 这个项目由两层组成（先读这一节）

**BetterNemo ≠ CUELoader。** 仓库里是两套东西：

| | **BetterNemo（BN 专有层）** | **CUELoader（跨宿主扩展引擎）** |
| --- | --- | --- |
| 职责 | 在编程猫 Nemo App 的 WebView 里做引导、加载动画、调试通道、原生桥接，并把作品数据与扩展数据互相转换 | 与宿主无关的「通用扩展（.cue.js）」加载器：抓 webpack require / heart、注册积木、刷工具箱、拦截 XHR |
| 源码 | `bn/loader/` + `bn/utils/`（ESM） | `src/`（ESM 分层） |
| 产物 | `loader.js` + `dist/utils.js` | `dist/CUELoader.user.js` |
| 能否独立运行 | 不能，绑定 dsbridge / `_dsf` / `_dsaf` / `_dsb` | 能，同一份代码可作 Tampermonkey 脚本跑在 kitten / kitten4 / kn / knp |

> ⚠️ `loader.js` 与 `dist/*.js` 都是**构建产物**（`loader.js`、`dist/loader.js`、`dist/utils.js` 文件头带 `AUTO-GENERATED`）。改它们请改 `bn/` 或 `src/` 下的源码再 `npm run build`，直接改会被下次构建覆盖。
> 目录 `better-nemo/` 已删除，运行时统一从 `dist/` 读取。

### 启动链路（真实顺序）

```
workspace.html
  ├─ <script>const BetterNemoVersion = "..."</script>   ← 版本号先由页面注入
  └─ <script src="loader.js">                          ← bn/loader 的产物
        │
        ├─ installHooks()  往 Object.prototype 挂模块路径 key，接管宿主 webpack 模块
        ├─ window.BN_CUEL_BRIDGE = bridge             ← 两层的通信总线
        ├─ startDebugServer() / loadStyle("style.css")
        └─ 顺序加载 dist/utils.js → dist/CUELoader.user.js → workspace.bundle.*.js
```

### 两层的契约：`BN_CUEL_BRIDGE`

唯一的跨层接口，改一侧必须同步另一侧：

| 方向 | 字段 | 语义 |
| --- | --- | --- |
| CUELoader → utils | `CUE_EXTS` | 已安装扩展注册表，供保存时序列化 |
| CUELoader → utils | `installExt(code)` | BN 层「自定义(选择文件)」导入时反向调用 |
| utils → CUELoader | `WORK_EXT_DATA` | 从作品里解析出的扩展数据（`{CUE: {...}}`） |
| utils → CUELoader | `emit("workExtDataLoaded")` | 数据就绪通知（可能晚于 CUELoader 加载） |

**持久化载体**：扩展数据与作品配置以 `<BN_WORK_EXT_DATA>{"CUE":{...},"CUE_CONFIG":{...}}</BN_WORK_EXT_DATA>` 追加在作品 XML 首个块末尾（`CUE_CONFIG` 仅在非默认配置时写入）。保存时 `bn/utils/native.js` 劫持 `dsbridge.call`（`REQUEST_ALL_SAVE_DATA`）写入，配置对象通过 `BN_CUEL_BRIDGE.getWorkConfig()` 读取；加载时劫持 `_dsaf.postMessageAsyn`（`LOAD_BCM`）剥离还原。普通作品 JSON 里配置字段为顶层 `CUE_CONFIG`，由 `src/features/work-config.js` 统一读写。

改这段 = 改**存档格式**，必须向后兼容旧作品。

### 原生端 CUEL 注入（本地存储 + 设置页同步）

原生端（smali）注入已从「APK 内置字符串」改为「设备本地文件」：

- **存储**：`BnCuelStore`（`classes2_smali/.../toolssdk/cpp/view/`）负责
  `getExternalFilesDir(null)/bn_cuel/{cuel.min.js,cuel.version.json}` 的读写（取不到外部目录退回 `getFilesDir()`）。
  本地缺失或过短时用 `BnCuelJs.js()`（`gen-inject-smali` 生成的构建快照）播种；写文件走 `.tmp` + rename。
- **KN 编辑器加载**：`BnCloudInject` 拦截 `/cuel.min.js` 时由 `BnCuelStore.response(ctx)` 返回本地文件字节
  （`Cache-Control: no-store`）。`<head>` 改写与 `bootJs()` 注入的脚本 URL 不变，命中拦截后内容来自本地文件。
- **设置页卡片**：`BnCuelSettings`（`classes2_smali/com/codemao/nemo/activity/`）在 `SettingActivity.onCreate`
  里 `attach`，往「应用版本」卡片后插入同风格卡片：本地版本（来自本地 `cuel.version.json`，无清单时显示内置 buildId）、
  云端版本（GET `https://cue-p.pages.dev/cuel.version.json` 对比 sha256，显示 `已是最新 / 有新版本`）与紫色「同步」按钮。
- **同步**：`BnCuelStore.sync(ctx)` 拉取 `cuel.version.json` + `cuel.min.js`，校验 sha256 与 bytes 后原子覆盖本地两个文件；
  设置页按钮点击后在后台线程执行，完成后 Toast 并刷新文案。
- **原生文件选择（`BnFilePicker`）**：Nemo 与 KN 的 WebView（`creativestore.DWebView` / `toolssdk.DWebView`）在 `init()` 里
  `install()` 注入 `__bnFilePicker` 桥对象，并在页面加载后补注入标准 API 垫片，原生实现 Android WebView 缺失的
  `window.showOpenFilePicker`（`ACTION_OPEN_DOCUMENT` + 无界面 `PickerFragment` 拿 Activity 结果，base64 回传，JS 构造 `File`）。
  Web 端只调用标准 `showOpenFilePicker`（BN 的扩展导入、Nemo 自定义选择文件都走它），不再依赖 DroidNet 文件选择器。
- **KN 原生菜单与存档**：`PickCatQuitPop.onCreate` 调 `BnKnMenu.attach` 只追加一个「更多功能」按钮（复用原按钮样式），
  点击用 `BnCloudInject.evalInEditor` 调页面 `window.CUEL_NATIVE_ACTION('more')`，由 WebView 的 `src/ui/more-menu.js`
  渲染同风格菜单（导入扩展 / 扩展商城 / 作品配置，后续加项只改 JS 菜单列表）；`BnCloudInject.onLoaded` 记录编辑器 WebView。
  KN 原生端存档走 `network.fileUpload` 桥而非 XHR，`src/features/kn/native-save.js` 劫持 `_dsbridge.call` 在该调用里把 `CUE` 扩展数据写入作品 JSON（兼容 `text` / `dataUrl`）。
- 改完 smali 用 `npm run apk` 真机验证（Wi-Fi adb 大包 push 易断，可改用 `adb install -r -d --streaming`）。

### 跨层全局契约（改名前先全局搜索）

`bn/loader/index.js` 末尾把这些显式挂到 `window`，`bn/utils` 与历史扩展通过它们交互：

```
hook, get_run_mgr, loadScript, loadStyle, hideLoader, setLoaderInfo,
isPhoneTestEnv, isPCTestEnv, isCloudflareEnv, extensionMgrLog, extensionMgrError,
EventEmitter, DroidNetClient, dnc, getBrowserVersion,
debugServer, WS_DEBUG_SERVER, HTTP_DEBUG_SERVER
```

`bn/utils/index.js` 额外挂出扩展作者 API：`regToolbox / regBlocks / regDomainFunction / rewriteDomainFunction / regAction / regSimpleEvent / emitSimpleEvent / checkRootBlock / getEventParams / defineEventParam / waitHook / waitGetGlobal / str2xml`。

CUELoader 只依赖三个：`BN_CUEL_BRIDGE`、`BetterNemoVersion`、`HookRuntime`。

## 目录结构

```
loader.js                ① 生成物：bn/loader/ → 引导器
bn/
  loader/                ① 引导层源码
    index.js             入口：按固定顺序装配以下模块
    hooks.js             Object.prototype 模块钩子
    bridge.js            BN_CUEL_BRIDGE
    env.js               环境探测 + 调试端点 + PLAYER
    loading.js           加载动画遮罩 + setLoaderInfo
    debug.js             console/错误转发到本地 WS
    droidnet.js          DroidNetClient
    io.js                loadScript/loadStyle/getBrowserVersion
    pctest.js            电脑端测试时隐藏舞台
    util.js              get_run_mgr / 扩展管理日志
  utils/                 ① BN 运行时工具层源码
    index.js             聚合导出 + 启动 hijackNative()
    wait.js              等待宿主就绪的探针
    blocks.js            积木盒与解释器注册
    actions.js           事件注册
    params.js            事件参数积木
    register.js          批量注册积木
    state.js             blockObjects / rootBlockChecks
    native.js            dsbridge 劫持 + 作品扩展数据注入
src/                     ② CUELoader 源码
  core/                  env.js / store.js / utils.js / probe.js
  adapters/              base.js + kitten/kittenPlayer/kitten4/kitten4Player/kn/knPlayer/bn/bnPlayer + index.js
  ui/                    styles.js（统一样式表）/ theme.js（mdui 主题）/ toast.js / shop.js / work-config.js / more-menu.js / changelog.js / assets/
  features/              install/import/workdata/toolbox/block-images/block-factory/bn/fix/expose/main/turbowarp/work-config
  features/kn/           KittenN 专属特性：knpro.js / block-search.js / version-dialog.js
  index.js  meta.txt  vendor/
scripts/                 构建、校验、打包脚本
dist/                    构建产物；仅 loader.js / utils.js / CUELoader.user.js 入库，
                         其余（*.min.js、meta.json）为可再生成中产物（gitignore）
version/assets/webview/  升级包静态资源 + 打包时写入的运行时文件
classes*_smali/ other/ res/ icon/   逆向资源与存档（gitignore，勿动）
```

## 架构约定（`src/`，即 CUELoader）

- 环境差异一律走 `src/adapters/`。**禁止在业务模块写 `switch (env)`**。
- `Adapter` 接口：`getWebpackReq` / `getHeart` / `reloadToolbox` / `addMenuButton` / `interceptXhr` / `applyFix` / `getStageTarget`。
- `kitten4` 继承 `kitten`，`knPlayer` 继承 `kn`；网页播放器 `kitten-p` / `kitten4-p` 分别继承 `kitten` / `kitten4`。
- 网页播放器（`player.codemao.cn/old/*` = K3、`/new/*` = K4、`nemo.codemao.cn/w/*` = Nemo = `bn-p`）没有积木编辑区：`adapter.hasBlockEditor()` 为 `false`，`installExt` 跳过 Blockly 定义与工具箱，只注册 `heart.registry` 的 domain function / action；作品数据以 `.json` / `.bcm` 加载（可能 `responseType=json`），由 `workdata.js` 统一拦截。扩展安装后调用 `adapter.onExtInstalled()` 清理旧播放器的程序缓存，避免作品在安装前已被编译成缺失扩展积木。
- **Nemo 网页播放器（`bn-p`，`src/adapters/bnPlayer.js`）**：宿主是独立 webpack 5 构建 `webpackChunknemo`，runtime **没有 `req.c`**（模块缓存是闭包私有），所以 `getHeart` 不能走 `scanCachedModules`，只能 `probeFactories` 按「单例 getter 源码含 `get_instance`」过滤后取 `get_heart()`。作品 `.bcm` 是 JSON，BN 原生存档把扩展数据以 `<BN_WORK_EXT_DATA>{json}</BN_WORK_EXT_DATA>` 追加在某个实体的 `blocksXML` 末尾：`bnPlayer.interceptXhr` 在 XHR 实例上重写 `responseText` getter，宿主读取前就剥离标签并把扩展数据折叠成顶层 `CUE` 字段，再交给通用弹窗/安装流程；`workdata.js` 的 `extractBnWorkExtData` / `transformBnWorkData` 同时兜底 `responseType=json`。Nemo 播放器没有 KN 的图标 sprite 与排版类，信任弹窗走自包含的 `showWebPlayerTrustDialog`。
- **KN Next 编辑器（`knn`，`knn.pickcat.dao3.fun/editor`）**：KittenN 的重制版，但底层完全不同——Vite/Rolldown ESM 分块（**没有 webpack require**）、Blink 积木引擎（`blink-native-fields` chunk 加载后挂出 `window.Blockly`）、新 heart（每次运行由 `kn-stage-shared` 的 `new_heart()` 新建，registry 是类实例，没有 `run_mgr` / OptiCompiler / stageUtils）。适配点在 `src/adapters/knn.js`：扫描资源/入口 `mapDeps` 找到分块 URL，动态 import 同一模块拿到原型，给 `Registry.prototype.register/register_action_type` 与 `RuntimeManager` 原型打补丁，把扩展 domain function 和事件 responder 自动注入每个新 registry 并捕获真实 rm 作 facade heart；扩展数据写入作品 `document.extensions.cueloader`（fetch 拦截保存请求并重算 contentHash，回执哈希按宿主本地快照还原；打开作品时从快照提取并预加载 Blink 后安装）。宿主脚本图校验/剪贴板/文本互转都通过 `composition.blocks.get(opcode)` 查官方积木目录，扩展积木需由 `adapter.registerHostBlocks(ext)` 登记，KNN 实现对 `Map.prototype.get` 做定向兜底（仅命中扩展积木类型且目标 Map 像积木目录时才返回自建目录条目），否则拖出扩展积木会报 `UNSUPPORTED_OPCODE 尚未支持积木`。KN Next 的脚本默认是新的 `kn.opcode` 指令引擎（`OpcodeBlinkBoard` + `script-search` 调色板），旧 Blink 块不能直接拖入：`registerHostBlocks` 还会给每块生成新引擎操作描述注入 `ml` 操作表（`Map` 迭代/get 兜底，块类型为 `kn2_<type>`）、生成 `kn2_*` Blink 定义与节点 shape（`C.nodes` `Map.get/has` 兜底，旧调色板未刷新时也能识别），`reloadToolbox` 始终为新引擎生成 `kn2_*` 块与 `kn2_string/number/boolean/array/empty` 影子块（等宿主调色板注册出 `kn2_*` 定义后再挂分类，避免先挂旧式 `<shadow type="text">` 分类；重建/卸载分类必须走 `toolbox.remove_child`，`TreeNode.dispose` 不会从父节点移除，遗留的旧分类会重名并卡死积木盒）。KN Next 的 Blink 已不再注册旧版 `text`/`multiline_text` 用到的 `text_quotes` 扩展，适配器会在 Blink 就绪时补注册一个空实现，避免旧式影子块触发 `extension not found`。旧 `field_input/field_number` 在新引擎里会降级成值输入槽。顶部「扩展」菜单直接复用宿主 `.kn-btn--header-slot` / `.kn-menu` / `.kn-menu__item` 类与 `--B1/--T3/--S2/--kn-font-sans` 变量。仍待补齐：`getStageTarget`（`utils.actor`）、作品配置的 runtimeKey 映射、旧 KN 的文本互转 / 积木搜索。
- 用户脚本以 `document-start` 注入（KN Next 的 API 客户端可能在模块求值阶段就 `fetch.bind(globalThis)`）；`utils.addStyle` 在 `document.head` 尚未出现时会把样式排队到 DOMContentLoaded。
- 共享可变状态在 `src/core/store.js`，用 `setWebpackReq` / `setHeart` 赋值（import 绑定不可变）。
- 依赖方向 `core ← adapters ← features/ui`；**`adapters → features` 禁止**（`interceptXhr` 用 ctx 注入规避循环）。
- **样式一律写在 `src/ui/styles.js`**：所有自绘 UI（积木搜索面板、更新弹窗、扩展信任弹窗、扩展商城、Toast）与宿主补丁（各 adapter 的 `applyFix`）的 CSS 都在这里分块维护，用 `cuel-` 前缀 + `--cuel-*` 变量；模块只调 `ensureStyles("块名")` / `injectStyle(dynamicCss)`，**禁止在业务模块里再写 `addStyle` 拼 CSS 或堆内联 style**。
  唯一例外是 `src/ui/theme.js`（mdui 主题变量，第三方产物）和复刻宿主 DOM 的内联属性（宿主 React style prop 的等价物）。
- **TurboWarp 翻译层（`features/turbowarp.js`）**：`installExt` 检测非 CUE 的 TurboWarp 源码后调用 `translateTurboWarp`，在 Scratch 兼容壳里执行源码并读取 `getInfo()`，产出与 `exports.extension` 同构的对象再走统一安装链路。`_sourceCode` 始终保存**原始 TW 源码**（存储/存档不存翻译结果，每次安装重译）。改 `installExt` 入参分支或 TW 积木映射时同步 `scripts/test-turbowarp.mjs`；扩展商城 TurboWarp 源直接抓取 `https://extensions.turbowarp.org/` 页面（CORS 已放开）。
- **KN 专属特性放 `src/features/kn/`**（`knpro` / `block-search` / `block-text` / `version-dialog`），只在 `isEnv(ENV.KN, ENV.KN_PLAYER)` 分支里使用；通用能力不要往这个目录里放。
- **KN 文本互转（`features/kn/block-text.js`）**：宿主「复制所有积木文本 / 粘贴文本为积木」由两个懒创建的单例承担（`blockGenerater` 管文本→积木、`blockParser` 管积木→文本），各自持一份 `configOptions`（`blocksOptions` 关键字→`{type,args}`、`chineseNameDict` type→关键字），里面只有内置积木。扩展安装时按 `message0`/`args0` 生成等价条目注入这两个单例，卸载时撤掉。
  改动注意四点：① 两个单例在构造时各把传入配置包成 `new ly(cfg)` 的**私有副本、之后只读**（宿主每次转文本只把 `getBcmTranslatorConfigOptions()` 重新并进 BlockGenerater，BlockParser 再无合并机会），所以必须在单例的 `parse` / `generateBlockJsons` 上挂钩子，在**读配置那一刻**补登记，不能只在安装时改一次；② 关键字是 `扩展type_静态文字`（改 `message0` 静态文字 = 旧文本贴不回来）；③ 事件积木**不要**加进 `topBlocks`（宿主会把它的 `next` 折进不存在的 DO 语句槽，整段积木体会丢）；④ 探测宿主单例只能走 `scanCachedModules` / `probeFactories`，禁止全量遍历。
- **作品配置（`features/work-config.js` + `ui/work-config.js`）**：配置项在 `WORK_CONFIG_SCHEMA` 里用 JS 声明（`switch` / `switch-number`，带 `runtimeKey` 的项启用时写入 `run_mgr.config.config[runtimeKey]`），弹窗按 schema 渲染 MDUI 非全屏对话框，保存在作品数据 `CUE_CONFIG`。编辑器菜单（扩展商城之后）提供入口；编辑器与播放器都会应用克隆限制、隐藏更新日志，**「自动运行」只在播放器生效**（各 adapter 的 `autoRun()` 适配宿主按钮/桥接）。
- **宿主 webpack 模块探测一律走 `src/core/probe.js`**：`scanCachedModules` 只读 `req.c`（零副作用，常规路径）；`probeFactories` 先用工厂源码静态过滤、只实例化命中的极少数模块，作为兜底。
  **禁止 `for (const id of Object.keys(webpackReq.m)) webpackReq(id)` 这类全量遍历**：它会把背包、画板等尚未加载的 React 面板按 id 顺序提前实例化，循环依赖在那一刻被错误截断后，面板作用域里捕获到的组件永久是 `undefined`，宿主渲染即抛 React error #130。
  兜底探测命中后**不要清理 `webpackReq.c`**：heart / DialogApi 这类宿主单例会因宿主重新执行工厂而变成第二个实例，钩子挂到孤儿对象上。`npm run test:probe` 用循环依赖模型守着这两条底线。

## 开发流程

```bash
npm install          # 首次

npm run dev          # watch + 自动同步到运行时路径，改 src/ 或 bn/ 立即生效
npm run build        # 一次性构建到 dist/
npm run build:sync   # 构建并同步（等价于 dev 的单次版）
npm run check        # build + verify + verify:bn + smoke，提交前必跑
```

`npm run dev` / `build:sync` 的同步映射：

| 产物 | 落地到 |
| --- | --- |
| `dist/loader.js` | `loader.js` |

其余产物留在 `dist/` 原地，`loader.js` 直接按 `dist/utils.js`、`dist/CUELoader.user.js` 引用。

只有 `loader.js` 需要同步到根目录（页面用 `<script src="loader.js">` 引入）；它引用的两个文件本来就在 `dist/`。

### 校验脚本与基线

| 命令 | 作用 |
| --- | --- |
| `npm run verify` | CUELoader：对比产物与基线的 `window.*` 赋值、函数清单 |
| `npm run verify:bn` | BN 层：在 mock DOM 中分别加载新旧 bundle，对比全局键、`Object.prototype` 钩子、`BN_CUEL_BRIDGE` 形状、`regBlocks` 真实调用结果 |
| `npm run smoke` | mock DOM 下加载 CUELoader 产物，验证加载期无异常 |
| `npm run test:probe` | 用循环依赖模型验证模块探测不执行无关工厂、不污染 `webpackReq.c` |
| `npm run test:block-search` | 快速添加积木的搜索：中文 / 类型 / 全拼 / 缩写 / 多音字 |
| `npm run test:block-text` | 文本互转的配置生成：关键字 / 参数 / 下拉表 / 去重 / 转义 |
| `npm run test:icons` | 图标字体子集覆盖检查：`src/` 里每个 `icon="..."` 都必须在子集里 |
| `npm run gen:mdui` | 重新生成 `src/vendor/mdui.js`（按组件清单打包的 mdui 子集） |

> 两个 verify 的基线固定为 `scripts/lib/baseline.mjs` 中的 `PRE_REFACTOR_REF`（重构前最后一个手写单体提交），因此**可长期复跑**；不会因为后续提交而漂移成「自己比自己」。可用 `--ref=<commit>` / `--baseline=<file>` 覆盖。

### 真机快速验证（临时 APK）

```bash
npm run apk             # 构建 → 汇编 dex → 重打包 → 签名 → adb push + 安装 → 启动
npm run apk:pack        # 只出包（--no-install）
npm run apk -- --no-dex # 跳过 smali 汇编，只改 webview 资源时用
```

`scripts/dev-apk.mjs` + `scripts/lib/apk.mjs`（自带的 zip 重打包器）+ `scripts/lib/apk-sign/Signer.java`。
它把当前源码做成**完整快照**：替换 `classes{,2,3}.dex` 与 `assets/webview/{workspace.html,loader.js,style.css,dist/*}`，
所以装了临时包就不用再走升级包流程。产物 `build/tmp/devapk/bn-dev.apk`，`workspace.html` 里的版本号是 `dev.<yymmdd.HHmm>`。

依赖（都在 gitignore 覆盖的目录里，换机器要自己补齐）：

| 文件 | 作用 |
| --- | --- |
| `build/tmp/dev_base.apk` | 原版 `base.apk`（`--base=` / `BN_BASE_APK` 可覆盖） |
| `build/lib/smali.jar` | smali 汇编器（`SMALI_JAR` 可覆盖） |
| `build/tmp/sign/apksig.jar` | 签名库（`APKSIG_JAR`；本机没有 Android SDK，故不依赖 `apksigner`） |
| `build/tmp/sign/testkey.{x509.pem,pk8}` | AOSP testkey —— 设备上装的就是这个签名，才能 `-r` 覆盖安装不丢数据 |

实现要点（改之前先读）：

- **不重压整个包**：未替换条目按原字节搬运，保留原压缩方式与 CRC，218MB 的包只花几秒；只有替换的 8 个条目重新 deflate。
- **stored 条目必须 4 字节对齐**：dex 尺寸变化会让后面所有 stored 条目错位，`resources.arsc` 一错位就 `INSTALL_PARSE_FAILED`。每个 stored 条目都重算补白（额外字段 `0xd935`），脚本末尾会自检一遍。
- **签名必须丢旧 v1 文件**：`META-INF/*.SF|RSA|DSA|EC|MANIFEST.MF` 留在包里会让 `pm install` 报签名冲突。
- **dex 按目录内容哈希缓存**（`build/tmp/devapk/dex-cache/`）：smali 没改就复用，改过才重新汇编（约 20s/个）；`gen-inject-smali` 改了 `BnCuelJs.smali` 自然会让 `classes2` 的缓存失效。
- **启动走 `cmd package resolve-activity`**：`CreateBcmNemoActivity` 未导出，`am start` 拉不起来；解析不到才退回 `monkey`。

## 打包流程

```bash
npm run package          # 构建 → 生成版本号 → 组装 → 打包（交互确认）
npm run package:ci       # 非交互（--yes）
```

`scripts/package.mjs`（替代已删除的 `version/snapshot.py`）做的事：

1. 渲染 `template.html` → `version/assets/webview/workspace.html` + 根 `workspace.html`
2. 拷贝运行时产物到 webview 根：`loader.js`、`style.css`，以及 `dist/{utils.js,CUELoader.user.js}`
3. 打包 `version/assets` → `version/快照<ver>升级包.zip`（条目名 `assets/webview/...`，与原格式一致）
4. 若 `git status` 显示 smali 有改动且能找到 `SMALI_JAR`（或 `build/lib/smali.jar`），把 `classes*.dex` 追加进包；找不到则**警告并跳过**（不再像旧脚本那样直接崩）
5. 归档 `version/archive/<ver>.zip`，更新 `version/latest.txt`

版本号规则：`yyMMdd.N`，N 由 `version/archive/` 中当天已有的包自动递增。

注意事项：

- 旧包默认保留，需要清理加 `--clean`（避免误删历史产物）。
- `style.css` 现在会进包（旧脚本漏了它，导致加载动画样式 404）。
- 包内布局：`assets/webview/{loader.js,workspace.html,style.css,dist/*}`，与 `loader.js` 的相对引用一致。

### 内联大资源与体积控制

`dist/CUELoader.user.js`（以及 `cuel.min.js`）会把 vendor、样式、图片、字体全部内联在一个文件里，
APK 和升级包都带上它，改这些资源前先看体积：

| 资源 | 位置 | 现状与约束 |
| --- | --- | --- |
| 更新弹窗横幅 | `src/ui/assets/update-banner.js` | 1020x1440 WebP q85（44KB，base64 59KB），由 1360x1920 PNG 转码；**不要再放回 PNG**（原 274KB / base64 366KB） |
| Material Icons 字体 | `src/ui/assets/material-icons.js` | woff2 子集，仅保留 `icon="..."` 用到的图标及连字（1.3KB，原全量 128KB）；新增图标必须重新生成：`python scripts/gen-icon-font.py <完整 material-icons.woff2>`（需 `pip install fonttools brotli`），`npm run test:icons` 会拦住漏生成的图标 |
| mdui | `src/vendor/mdui.js` | 按需打包的子集（157KB，原全量 402KB），源清单（组件 / 全局函数）在 `scripts/gen-mdui.mjs` 顶部；新增 `mdui-*` 标签或 `mdui.*` 调用后执行 `npm run gen:mdui`（依赖 devDependencies 里的 `mdui@2.1.5`） |

生成物（`update-banner.js` 的 base64、`material-icons.js`、`vendor/mdui.js`）都可以入库，但只能由脚本/转码产生；
替换素材时保持「WebP + 子集字体 + mdui 子集」这三层优化，不要回退成全量资源。`src/vendor/base64.js` 是 `js-base64`，体积很小无需处理。

### 同步 cuel.min.js 到 CUE-Player（云端分发点）

APK 里的 `BnCloudInject` 用**固定 URL** 注入 `https://cue-p.pages.dev/cuel.min.js`，
所以 `dist/CUELoader.user.min.js` 必须被推送到另一个仓库 `CUE-Player`
（GitHub → Cloudflare Pages）。发版就一条命令：构建 → 拷贝 → 写指纹 → commit → push：

```bash
npm run sync:player          # 一条命令发版；push 会触发 Pages 自动部署
npm run check:player         # 只比对，CUE-Player 落后则退出码 1
```

细粒度开关（`node scripts/sync-player.mjs`）：

| 参数 | 作用 |
| --- | --- |
| `--no-push` | 只提交，不推（想先本机 / 真机验证） |
| `--no-commit` | 只拷文件，不动 git |
| `--check` | 只比对，不写文件 |
| `--dry-run` | 打印计划，不落盘 |

- 目标目录：`CUE_PLAYER_DIR` 环境变量 → 缺省 `../CUE-Player`。
- 清单 `cuel.version.json` 存 `sha256 / bytes / syncedAt / sourceCommit`，
  CUE-Player 侧的 `scripts/check-cuel.mjs` 用它校验「线上那份是哪次构建」，CI 会拦漂移。
- `npm run build` 结束会自动比对一次指纹，落后打警告（找不到 CUE-Player 则静默跳过）。
- push 前会检查本仓库工作区：有未提交改动时警告——此时 `dist/` 可能含未发布的源码。

## 代码风格

- ESM，4 空格缩进，字符串优先双引号。
- `//prettier-ignore` 的超长单行（内联 base64、vendored CSS）**不要格式化**。
- 日志走 `log()` / `error()`（`src/core/utils.js`）或 `bn/loader/util.js` 的专用前缀函数，不要随意新增裸 `console`。
- 这个项目靠真机验证：**顺手修复与功能改动分开提交**。

## 提交与协作约定

- 提交信息风格：`fix: ...`、`feat(...): ...`、`docs: ...`、`refactor: ...`，可用中文。
- 生成物（`loader.js`、`dist/loader.js`、`dist/utils.js`、`dist/CUELoader.user.js`）需要入库，但**只能通过构建产生**。
- 重构与功能修复分开提交。
- 发布前：`npm run check` 全绿 + 真机回归（BN 编辑器 / BN Player / KN 编辑器 / Kitten4）。

## 安全注意事项

- `.cue.js` 在宿主运行时内以 `new Function` 执行，**本质是任意代码执行**。作品侧的「即将安装以下扩展」信任确认（`src/features/workdata.js`）不得削弱。
- 不要提交密钥、token、内网地址。`bn/loader/env.js` 里的 `WS_DEBUG_SERVER` / `HTTP_DEBUG_SERVER`（`192.168.1.6`）是遗留调试配置，不要扩散。
- `classes*_smali/` 与 BCMKN AES-GCM 解密仅用于兼容性适配，遵守相关条款，不要外传。
