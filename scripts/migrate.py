#!/usr/bin/env python3
"""一次性迁移脚本：把 better-nemo/CUELoader-preview.user.js 按 section 边界
切分成 src/ 下的 ES 模块，只做文本切分 + 补 import/export，不改业务逻辑。

用法：python build/migrate.py
"""
import os

SRC = "better-nemo/CUELoader-preview.user.js"
OUT = "src"

# 用 split("\n") 而非 splitlines()：原文件是 CRLF，且 splitlines 会识别
# 额外的 Unicode 行分隔符，导致与 grep/wc 的行号不一致。
with open(SRC, encoding="utf-8") as f:
    text = f.read()  # universal newlines: \r\n -> \n
lines = text.split("\n")
if lines and lines[-1] == "":
    lines.pop()  # 去掉文件末尾换行产生的空元素，使 lines[i] 精确对应第 i+1 行


def body(a, b):
    """1-based 闭区间 [a, b]，返回这些行拼接的文本（含末尾换行）。"""
    return "\n".join(lines[a - 1 : b]) + "\n"


def write(rel, text):
    path = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def module(rel, a, b, head, tail):
    write(rel, head + body(a, b) + tail)


# --- 纯切分（不参与模块转换，build 时作为 banner 原样注入） ---
write("meta.txt", body(1, 16))
write("vendor/base64.js", body(17, 24))
write("vendor/mdui.js", body(25, 32))

# --- 业务模块 ---
module(
    "utils.js", 95, 385,
    'import { SCRIPT_NAME, e, env } from "./globals.js";\n\n',
    '\nexport { log, error, isPlayer, isPC, getCookie, htmlEncode, textToXml, textToHtml, isRecord, hexToRgb, rgbToHex, darkenColor, addStyle, loadScript, loadStyle, storage, knNewToast, getBlockly, getWorkspace, getElement, getBlockDefine };\n',
)

module(
    "host.js", 386, 504,
    'import { e, env } from "./globals.js";\nimport { isRecord, log, error } from "./utils.js";\n\nexport let webpackReq;\nexport let heart;\n\n',
    '\nexport { getWebpackReq, getHeart };\n',
)

module(
    "toolbox.js", 505, 594,
    'import { e, env, exts } from "./globals.js";\nimport { getWorkspace, getElement, textToXml } from "./utils.js";\n\n',
    '\nexport { reloadToolbox };\n',
)

module(
    "install.js", 595, 1120,
    'import { SCRIPT_NAME, e, env, exts, extBlockFunc, kn } from "./globals.js";\nimport { log, error, isPlayer, textToXml, textToHtml, darkenColor, addStyle, knNewToast, getBlockly } from "./utils.js";\nimport { heart } from "./host.js";\nimport { reloadToolbox } from "./toolbox.js";\n\n',
    '\nexport { installExt };\n',
)

module(
    "import.js", 1121, 1185,
    'import { e, env } from "./globals.js";\nimport { getElement, addStyle, log, error } from "./utils.js";\nimport { installExt } from "./install.js";\n\n',
    '\nexport { addExtImportBtn };\n',
)

module(
    "workdata.js", 1186, 1357,
    'import { e, env, exts, kn } from "./globals.js";\nimport { log, error, isPlayer, knNewToast } from "./utils.js";\nimport { installExt } from "./install.js";\n\n',
    '\nexport { extDataKey, modifyWorkData, processResponseText, hijackXhrReq };\n',
)

module(
    "shop.js", 1358, 1614,
    'import { e, env } from "./globals.js";\nimport { log, error, htmlEncode, storage, knNewToast, getElement, addStyle } from "./utils.js";\nimport { installExt } from "./install.js";\n\n',
    '\nexport { extShop };\n',
)

module(
    "knpro.js", 1615, 2139,
    'import { SCRIPT_NAME, e, kn } from "./globals.js";\nimport { log, isPlayer, isPC, storage, knNewToast, getElement, getBlockly, getWorkspace, getBlockDefine } from "./utils.js";\nimport { webpackReq } from "./host.js";\nimport { processResponseText } from "./workdata.js";\n\n',
    '\nexport { knPro };\n',
)

module(
    "bn.js", 2140, 2153,
    'import { exts } from "./globals.js";\nimport { log } from "./utils.js";\nimport { extDataKey } from "./workdata.js";\nimport { installExt } from "./install.js";\n\n',
    '\nexport { betterNemo };\n',
)

module(
    "fix.js", 2154, 2197,
    'import { SCRIPT_NAME, e, env } from "./globals.js";\nimport { addStyle, getElement } from "./utils.js";\n\n',
    '\nexport { fixBug };\n',
)

module(
    "expose.js", 2198, 2228,
    'import { getBlockDefine } from "./utils.js";\nimport { installExt } from "./install.js";\n\n',
    '\n',
)

module(
    "main.js", 2230, 2411,
    'import { SCRIPT_NAME, e, env } from "./globals.js";\nimport { log, error, isPlayer, getElement, storage } from "./utils.js";\nimport { webpackReq, getWebpackReq, getHeart, heart } from "./host.js";\nimport { reloadToolbox } from "./toolbox.js";\nimport { installExt } from "./install.js";\nimport { addExtImportBtn } from "./import.js";\nimport { hijackXhrReq } from "./workdata.js";\nimport { extShop } from "./shop.js";\nimport { knPro } from "./knpro.js";\nimport { betterNemo } from "./bn.js";\nimport { fixBug } from "./fix.js";\n\n',
    '\nexport { main };\n',
)

print("migrate done")
