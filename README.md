# BetterNemo

<!-- [仓库-PC移植](https://github.com/HHCL233/BetterNemoPC) -->

<!-- [历史版本存档](http://sandpan.hppro1.hpnu.cn/BetterNemo) -->

[文档](https://better-nemo.feishu.cn/wiki/HH4kwHOoJihAVLkEIDacNawKnMf?fromScene=spaceOverview)

<!-- [扩展仓库](https://github.com/SandMo/BetterNemo-Extensions) -->

-----

项目已重构！

维护：Inventocode

BetterNemo团队 2026/11/28

## 架构速览

本仓库包含两层，详见 [AGENTS.md](./AGENTS.md)：

- **BetterNemo（BN 专有层）**：源码 `bn/loader/` + `bn/utils/` → 产物 `loader.js`、`dist/utils.js`
- **CUELoader（跨宿主扩展引擎）**：源码 `src/` → 产物 `dist/CUELoader.user.js`

启动顺序：`loader.js` → `dist/utils.js` → `dist/CUELoader.user.js` → 宿主 `workspace.bundle`；
两层通过 `window.BN_CUEL_BRIDGE` 通信。

运行时文件全部放在 `dist/`，`loader.js` 以相对路径引用；不再有 `better-nemo/` 目录。

## 开发

```bash
npm install
npm run dev      # 监听 src/ 与 bn/，构建后自动同步 loader.js
npm run check    # 构建 + 等价校验 + 冒烟（提交前必跑）
```

## 打包

```bash
npm run package    # 生成 version/快照<yyMMdd.N>升级包.zip 并归档
npm run player     # 生成 dist/site（落地页 + player/）
```

版本号格式 `yyMMdd.N` 自动递增；smali 有改动时自动追加 `classes*.dex`（需可用的 smali.jar）。
