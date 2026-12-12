# BetterNemo

<!-- [仓库-PC移植](https://github.com/HHCL233/BetterNemoPC) -->

<!-- [历史版本存档](http://sandpan.hppro1.hpnu.cn/BetterNemo) -->

[文档](https://better-nemo.feishu.cn/wiki/HH4kwHOoJihAVLkEIDacNawKnMf)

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
npm run apk      # 打临时 APK：构建 → 汇编 dex → 重打包签名 → adb 安装并启动
```

`npm run apk` 需要 `build/tmp/dev_base.apk`（原版 base.apk）、`build/lib/smali.jar`、
`build/tmp/sign/{apksig.jar,testkey.x509.pem,testkey.pk8}` 与已连接的设备；
临时包用 AOSP testkey 签名，与设备上已装版本一致，`-r` 覆盖安装不丢数据。
只出包不安装用 `npm run apk:pack`。

## 打包

```bash
npm run package    # 生成 version/快照<yyMMdd.N>升级包.zip 并归档
```

版本号格式 `yyMMdd.N` 自动递增；smali 有改动时自动追加 `classes*.dex`（需可用的 smali.jar）。
