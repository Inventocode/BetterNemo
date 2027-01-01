/**
 * 把 dist/CUELoader.user.min.js 合成进 smali。
 *
 * 产物：classes2_smali/com/codemao/toolssdk/cpp/view/BnCuelJs.smali
 *   .method public static js()Ljava/lang/String;
 *
 * 为什么不直接写一个巨大的 const-string：
 *   1. 单行太长会让 smali 汇编器和编辑器都很难受；
 *   2. 切片后每段都是一条普通 const-string，dex 更稳，改一个字符也只影响一段。
 *
 * 运行时由 BnCuelStore 作为「本地 cuel.min.js 不存在时的首次播种快照」：
 *   files/bn_cuel/cuel.min.js 才是 KN 编辑器注入时读取的本地文件（可由设置页同步更新），
 *   BnCloudInject.cuel() 把它包成 WebResourceResponse，在 shouldInterceptRequest 里直接吐给 WebView，
 *   页面仍然只是 <script src=".../cuel.min.js">，但内容来自本地存储，不走云端。
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "dist/CUELoader.user.min.js");
const OUT = path.join(ROOT, "classes2_smali/com/codemao/toolssdk/cpp/view/BnCuelJs.smali");
const CHUNK = 12000;

if (!fs.existsSync(SRC)) {
    console.error(`[gen:inject] 找不到 ${path.relative(ROOT, SRC)}，请先 npm run build`);
    process.exit(1);
}

const js = fs.readFileSync(SRC, "utf8");
const buildId = crypto.createHash("sha1").update(js).digest("hex").slice(0, 12);

/** JS 字符串 → smali 字符串字面量内部内容 */
function escapeSmali(text) {
    let out = "";
    for (const ch of text) {
        const code = ch.codePointAt(0);
        if (ch === "\\") out += "\\\\";
        else if (ch === '"') out += '\\"';
        else if (ch === "\n") out += "\\n";
        else if (ch === "\r") out += "\\r";
        else if (ch === "\t") out += "\\t";
        else if (code < 0x20 || code > 0x7e) {
            // 逐 UTF-16 码元写出，代理对会被拆成两个 \uXXXX，反汇编后等价
            for (let i = 0; i < ch.length; i++) {
                out += "\\u" + ch.charCodeAt(i).toString(16).padStart(4, "0");
            }
        } else out += ch;
    }
    return out;
}

// 按码点切块，避免把代理对劈开
const chunks = [];
let buf = "";
for (const ch of js) {
    if (buf.length + ch.length > CHUNK) {
        chunks.push(buf);
        buf = "";
    }
    buf += ch;
}
if (buf) chunks.push(buf);

const lines = [];
lines.push(".class public final Lcom/codemao/toolssdk/cpp/view/BnCuelJs;");
lines.push(".super Ljava/lang/Object;");
lines.push('.source "BnCuelJs.java"');
lines.push("");
lines.push("# 由 scripts/gen-inject-smali.mjs 自动生成，请勿手改");
lines.push(`# build-id: ${buildId}`);
lines.push(`# source: dist/CUELoader.user.min.js (${js.length} chars, ${chunks.length} chunks)`);
lines.push("");
lines.push(".method public static js()Ljava/lang/String;");
lines.push("    .registers 3");
lines.push("");
lines.push("    new-instance v0, Ljava/lang/StringBuilder;");
lines.push("");
lines.push(`    const/16 v2, 0x${Math.min(js.length, 0x7fff).toString(16)}`);
lines.push("");
lines.push("    invoke-direct {v0, v2}, Ljava/lang/StringBuilder;-><init>(I)V");
lines.push("");

for (const chunk of chunks) {
    lines.push(`    const-string v1, "${escapeSmali(chunk)}"`);
    lines.push("");
    lines.push("    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;");
    lines.push("");
}

lines.push("    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;");
lines.push("");
lines.push("    move-result-object v1");
lines.push("");
lines.push("    return-object v1");
lines.push(".end method");
lines.push("");
lines.push(".method public static buildId()Ljava/lang/String;");
lines.push("    .registers 2");
lines.push("");
lines.push(`    const-string v0, "${buildId}"`);
lines.push("");
lines.push("    return-object v0");
lines.push(".end method");
lines.push("");

fs.writeFileSync(OUT, lines.join("\n"), "utf8");
const size = fs.statSync(OUT).size;
console.log(`[gen:inject] ${path.relative(ROOT, OUT)}  <- ${js.length} chars / ${chunks.length} chunks / build ${buildId} (${(size / 1048576).toFixed(2)} MB)`);
