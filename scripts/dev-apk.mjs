// 真机快速验证：把当前源码打成临时 APK，推到设备上覆盖安装并启动。
//
//   npm run apk             构建 → 汇编 dex → 重打包 → 签名 → push + 安装 → 启动
//   npm run apk:pack        同上但只出包（--no-install）
//
// 参数：
//   --no-build              跳过 build + gen:inject（复用 dist/ 与现有 smali）
//   --no-dex                不重新汇编 smali，直接用上一次的 dex 产物
//   --no-install            只产出 APK，不碰设备
//   --no-launch             安装后不启动
//   --base=<apk>            指定基础包（默认 build/tmp/dev_base.apk）
//   --serial=<id>           多设备时指定序列号
//   --package=<pkg>         包名（默认 com.codemao.nemo）
//   --activity=<comp>       直接指定启动组件，跳过 resolve-activity
//   --clean-cache           清掉 dex 缓存后重跑
//
// 环境变量：ADB / SMALI_JAR / APKSIG_JAR / APK_CERT / APK_KEY
//
// 依赖（都在 build/ 下，已被 gitignore）：
//   build/lib/smali.jar                             smali 汇编器
//   build/tmp/dev_base.apk                          从设备 pull 下来的原版 base.apk
//   build/tmp/sign/apksig.jar + testkey.{x509.pem,pk8}   AOSP testkey（设备上装的就是这个签名，
//                                                   所以 -r 覆盖安装不丢数据）
//
// 注意：重打包会替换 classes{,2,3}.dex 与 assets/webview 下的 5 个运行时文件，
// 因此这个包等价于「源码 + 资源」的完整快照，装了它就不需要再走升级包流程。

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { rewriteApk, readApkEntries } from "./lib/apk.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "build/tmp/devapk");
const CACHE = path.join(OUT, "dex-cache");

const argv = process.argv.slice(2);
if (argv.includes("--help") || argv.includes("-h")) {
    console.log(fs.readFileSync(new URL(import.meta.url), "utf8").split(/\r?\n/).slice(0, 22).join("\n").replace(/^\/\/ ?/gm, ""));
    process.exit(0);
}
const flag = (name) => argv.includes(`--${name}`);
const opt = (name, fallback) => {
    const hit = argv.find((a) => a.startsWith(`--${name}=`));
    return hit ? hit.slice(name.length + 3) : fallback;
};

const NO_BUILD = flag("no-build");
const NO_DEX = flag("no-dex");
const NO_INSTALL = flag("no-install");
const NO_LAUNCH = flag("no-launch");
const PKG = opt("package", "com.codemao.nemo");
const SERIAL = opt("serial", "");
const ACTIVITY = opt("activity", "");

const rel = (p) => path.join(ROOT, p);
const log = (tag, msg) => console.log(`[${tag}] ${msg}`);
const fail = (msg, hint) => {
    console.error(`[error] ${msg}`);
    if (hint) for (const line of [].concat(hint)) console.error(`        ${line}`);
    process.exit(1);
};
const t0 = Date.now();
const elapsed = () => `${((Date.now() - t0) / 1000).toFixed(1)}s`;

// ---------- 0. 依赖定位 ----------
const firstExisting = (candidates) => candidates.find((p) => p && fs.existsSync(p));

const BASE_APK = firstExisting([
    opt("base", ""),
    process.env.BN_BASE_APK,
    rel("build/tmp/dev_base.apk"),
    rel("build/tmp/cur_base.apk"),
]);
if (!BASE_APK) {
    fail("找不到基础 APK", [
        "把原版 base.apk 放到 build/tmp/dev_base.apk，或用 --base=<路径> 指定。",
        "从设备取：adb shell pm path " + PKG + " | sed 's/package://' | xargs -I{} adb pull {} build/tmp/dev_base.apk",
    ]);
}

const SMALI_JAR = firstExisting([process.env.SMALI_JAR, rel("build/lib/smali.jar")]);
if (!SMALI_JAR && !NO_DEX) fail("找不到 smali.jar", ["放到 build/lib/smali.jar，或设置 SMALI_JAR"]);

const APKSIG_JAR = firstExisting([process.env.APKSIG_JAR, rel("build/lib/apksig.jar"), rel("build/tmp/sign/apksig.jar")]);
const CERT = firstExisting([process.env.APK_CERT, rel("build/tmp/sign/testkey.x509.pem")]);
const KEY = firstExisting([process.env.APK_KEY, rel("build/tmp/sign/testkey.pk8")]);
if (!APKSIG_JAR || !CERT || !KEY) {
    fail("签名工具不完整", [
        "需要 apksig.jar + 一套 key（APKSIG_JAR / APK_CERT / APK_KEY 可覆盖路径）。",
        "本机现成的：build/tmp/sign/{apksig.jar,testkey.x509.pem,testkey.pk8}",
        "testkey 是 AOSP 公开测试密钥，与设备上已装的版本一致，才能 -r 覆盖安装不丢数据。",
    ]);
}

fs.mkdirSync(OUT, { recursive: true });
if (flag("clean-cache") && fs.existsSync(CACHE)) {
    fs.rmSync(CACHE, { recursive: true, force: true });
    log("cache", "已清空 dex 缓存");
}

// ---------- 1. 构建 webview 产物 ----------
if (NO_BUILD) {
    log("build", "已跳过 (--no-build)");
} else {
    const steps = [
        ["构建", ["scripts/build.mjs"]],
        // BnCuelJs.smali 是由 dist/CUELoader.user.min.js 生成的，必须先跑，汇编出来的 classes2 才是新代码
        ["生成注入 smali", ["scripts/gen-inject-smali.mjs"]],
    ];
    for (const [label, args] of steps) {
        log("build", `${label}…`);
        const r = spawnSync(process.execPath, args, { stdio: "inherit", cwd: ROOT });
        if (r.status !== 0) fail(`${label}失败，已中止`);
    }
}

// ---------- 2. 渲染 workspace.html（带 dev 版本号，写临时目录，不动仓库里的文件） ----------
const DEV_VERSION = (() => {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `dev.${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}.${pad(d.getHours())}${pad(d.getMinutes())}`;
})();
const template = fs.readFileSync(rel("template.html"), "utf8");
if (!template.includes("{{VERSION}}")) fail("template.html 缺少 {{VERSION}} 占位符");
const workspaceHtml = Buffer.from(template.replaceAll("{{VERSION}}", DEV_VERSION), "utf8");
log("render", `workspace.html (BetterNemoVersion = ${DEV_VERSION})`);

// 这 5 个文件就是 assets/webview 里的运行时，与 package.mjs 打进升级包的集合一致
const WEBVIEW_FILES = [
    ["loader.js", "assets/webview/loader.js"],
    ["style.css", "assets/webview/style.css"],
    ["dist/utils.js", "assets/webview/dist/utils.js"],
    ["dist/CUELoader.user.js", "assets/webview/dist/CUELoader.user.js"],
];
const replace = new Map([["assets/webview/workspace.html", workspaceHtml]]);
for (const [from, to] of WEBVIEW_FILES) {
    const file = rel(from);
    if (!fs.existsSync(file)) fail(`缺少产物 ${from}，请先构建（去掉 --no-build）`);
    replace.set(to, fs.readFileSync(file));
}

// ---------- 3. smali → dex（按目录内容哈希缓存，没改过的目录直接复用） ----------
const DEXES = [
    ["classes_smali", "classes.dex"],
    ["classes2_smali", "classes2.dex"],
    ["classes3_smali", "classes3.dex"],
].filter(([dir]) => fs.existsSync(rel(dir)));

function hashDir(dir) {
    const abs = rel(dir);
    const files = [];
    (function walk(d) {
        for (const name of fs.readdirSync(d).sort()) {
            const full = path.join(d, name);
            const st = fs.statSync(full);
            if (st.isDirectory()) walk(full);
            else if (st.isFile()) files.push(full);
        }
    })(abs);
    const h = crypto.createHash("sha1");
    for (const f of files) {
        h.update(path.relative(abs, f).split(path.sep).join("/"));
        h.update("\0");
        h.update(fs.readFileSync(f));
    }
    return { hash: h.digest("hex").slice(0, 12), files: files.length };
}

/** --no-dex 时退化成「取该 dex 最新的一份缓存」 */
function newestCache(name) {
    if (!fs.existsSync(CACHE)) return undefined;
    const hits = fs
        .readdirSync(CACHE)
        .filter((f) => f.startsWith(`${name}.`) && f.endsWith(".dex"))
        .map((f) => ({ f: path.join(CACHE, f), t: fs.statSync(path.join(CACHE, f)).mtimeMs }))
        .sort((a, b) => b.t - a.t);
    return hits[0]?.f;
}

fs.mkdirSync(CACHE, { recursive: true });
const dexOutputs = new Map();
for (const [dir, dexName] of DEXES) {
    let out;
    if (NO_DEX) {
        out = newestCache(dexName);
        if (!out) fail(`--no-dex 需要 ${dexName} 的历史产物，但缓存是空的`, ["去掉 --no-dex 重跑一次"]);
        log("dex", `${dexName} 复用上次产物 (${(fs.statSync(out).size / 1024 / 1024).toFixed(1)} MB)`);
    } else {
        const { hash, files } = hashDir(dir);
        const cached = path.join(CACHE, `${dexName}.${hash}.dex`);
        if (fs.existsSync(cached)) {
            log("dex", `${dexName} 未改动，复用缓存 (${(fs.statSync(cached).size / 1024 / 1024).toFixed(1)} MB)`);
            out = cached;
        } else {
            log("dex", `汇编 ${dir}/ (${files} 个类) → ${dexName}… 约 20s`);
            const started = Date.now();
            const r = spawnSync("java", ["-jar", SMALI_JAR, "assemble", rel(`${dir}/`), "-o", cached], {
                stdio: "inherit",
                cwd: ROOT,
            });
            if (r.status !== 0 || !fs.existsSync(cached)) fail(`汇编 ${dir} 失败`);
            log("dex", `${dexName} ${(fs.statSync(cached).size / 1024 / 1024).toFixed(1)} MB (${((Date.now() - started) / 1000).toFixed(1)}s)`);
            out = cached;
        }
        // 同名 dex 只保留最新一份缓存，避免 build/tmp 无限增长
        for (const f of fs.readdirSync(CACHE)) {
            const full = path.join(CACHE, f);
            if (f.startsWith(`${dexName}.`) && full !== out) fs.rmSync(full, { force: true });
        }
    }
    dexOutputs.set(dexName, fs.readFileSync(out));
    replace.set(dexName, dexOutputs.get(dexName));
}

// ---------- 4. 重打包 ----------
const unsignedApk = path.join(OUT, "bn-dev-unsigned.apk");
const signedApk = path.join(OUT, "bn-dev.apk");
log("pack", `基础包 ${path.relative(ROOT, BASE_APK)} (${(fs.statSync(BASE_APK).size / 1024 / 1024).toFixed(0)} MB)`);
const startedPack = Date.now();
const result = rewriteApk(BASE_APK, unsignedApk, { replace, dropSignatures: true });
if (result.appended.length) log("pack", `基础包缺失、已追加：${result.appended.join(", ")}`);
log(
    "pack",
    `替换 ${result.replaced} 个条目，丢弃 ${result.dropped} 个旧签名文件，共 ${result.entries} 条目 / ${(result.bytes / 1024 / 1024).toFixed(1)} MB (${((Date.now() - startedPack) / 1000).toFixed(1)}s)`,
);

// ---------- 5. 签名（apksig 无 CLI 入口，先编译 scripts/lib/apk-sign/Signer.java） ----------
const signDir = path.join(OUT, "sign");
const signerSrc = rel("scripts/lib/apk-sign/Signer.java");
const signerCls = path.join(signDir, "Signer.class");
fs.mkdirSync(signDir, { recursive: true });
const needCompile =
    !fs.existsSync(signerCls) ||
    fs.statSync(signerCls).mtimeMs < Math.max(fs.statSync(signerSrc).mtimeMs, fs.statSync(APKSIG_JAR).mtimeMs);
if (needCompile) {
    log("sign", "编译签名包装…");
    // -encoding UTF-8：javac 在中文 Windows 上默认 GBK，注释里的中文会直接编译失败
    const r = spawnSync("javac", ["-encoding", "UTF-8", "-cp", APKSIG_JAR, "-d", signDir, signerSrc], { stdio: "inherit", cwd: ROOT });
    if (r.status !== 0) fail("javac 失败（需要 JDK，而不只是 JRE）");
}
const cp = [APKSIG_JAR, signDir].join(path.delimiter);
const sr = spawnSync("java", ["-cp", cp, "Signer", unsignedApk, signedApk, CERT, KEY, "21"], { stdio: "inherit", cwd: ROOT });
if (sr.status !== 0 || !fs.existsSync(signedApk)) fail("签名失败");
fs.rmSync(unsignedApk, { force: true });

// ---------- 6. 自检：替换的条目在不在、stored 条目是否还 4 字节对齐 ----------
const entries = readApkEntries(signedApk);
const byName = new Map(entries.map((e) => [e.name, e]));
const missing = [...replace.keys()].filter((n) => !byName.has(n));
const badSize = [...replace.keys()].filter((n) => byName.has(n) && byName.get(n).uncompSize !== replace.get(n).length);
const misaligned = entries.filter((e) => e.method === 0 && e.dataOffset % 4 !== 0);
if (missing.length || badSize.length || misaligned.length) {
    fail("APK 自检失败", [
        missing.length ? `缺失条目：${missing.join(", ")}` : "",
        badSize.length ? `大小不符：${badSize.join(", ")}` : "",
        misaligned.length ? `未对齐的 stored 条目：${misaligned.slice(0, 5).map((e) => e.name).join(", ")}` : "",
    ].filter(Boolean));
}
const arsc = byName.get("resources.arsc");
log("check", `自检通过：${entries.length} 条目，resources.arsc ${arsc.method === 0 ? "stored" : "压缩"} @ ${arsc.dataOffset}（% 4 = ${arsc.dataOffset % 4}）`);
log("done", `APK: ${path.relative(ROOT, signedApk)} (${(fs.statSync(signedApk).size / 1024 / 1024).toFixed(1)} MB)  总耗时 ${elapsed()}`);

if (NO_INSTALL) {
    log("adb", "已跳过安装 (--no-install)，手动装：");
    console.log(`        adb install -r -d "${signedApk}"`);
    process.exit(0);
}

// ---------- 7. adb：push → 安装 ----------
const ADB = process.env.ADB || "adb";
const adb = (args, { inherit = false } = {}) => {
    const full = SERIAL ? ["-s", SERIAL, ...args] : args;
    const r = spawnSync(ADB, full, { encoding: "utf8", cwd: ROOT, stdio: inherit ? "inherit" : "pipe" });
    if (r.error) fail(`无法执行 ${ADB}`, [String(r.error.message), "确认 adb 在 PATH 里，或设置 ADB 环境变量"]);
    return { status: r.status, out: (r.stdout || "") + (r.stderr || "") };
};

const devices = (() => {
    const r = adb(["devices"]);
    if (r.status !== 0) fail("adb devices 失败", [r.out.trim()]);
    return r.out
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("List of devices") && !l.startsWith("*"))
        .map((l) => l.split(/\s+/))
        .filter(([, state]) => state === "device")
        .map(([id]) => id);
})();
if (!SERIAL && devices.length === 0) fail("没有已连接的设备", ["插上 USB / 打开 adb 调试，然后 adb devices 确认"]);
if (!SERIAL && devices.length > 1) fail(`检测到多台设备：${devices.join(", ")}`, ["用 --serial=<id> 指定"]);
const serial = SERIAL || devices[0];
log("adb", `设备 ${serial}`);

const REMOTE = "/data/local/tmp/bn-dev.apk";
const startedPush = Date.now();
log("adb", `push ${(fs.statSync(signedApk).size / 1024 / 1024).toFixed(0)} MB → ${REMOTE}…`);
const push = adb(["push", signedApk, REMOTE]);
if (push.status !== 0) fail("adb push 失败", [push.out.trim()]);
log("adb", `push 完成 (${((Date.now() - startedPush) / 1000).toFixed(1)}s)`);

log("adb", "安装中（覆盖安装，保留数据）…");
const startedInstall = Date.now();
const install = adb(["shell", "pm", "install", "-r", "-d", REMOTE]);
adb(["shell", "rm", "-f", REMOTE]);
const out = install.out.trim();
if (/^Success/m.test(out)) {
    log("adb", `安装成功 (${((Date.now() - startedInstall) / 1000).toFixed(1)}s)`);
} else if (/INSTALL_FAILED_UPDATE_INCOMPATIBLE|signatures do not match/i.test(out)) {
    fail("签名与设备上已装版本不一致，无法覆盖安装", [
        "临时包用的是 AOSP testkey，设备上装的若是官方包就会冲突。",
        `确认要换签名就 adb uninstall ${PKG}（会丢本地数据），或换用与设备一致的 key。`,
    ]);
} else if (/INSTALL_FAILED_VERSION_DOWNGRADE/i.test(out)) {
    fail("版本号低于已装版本（-d 未生效），请先卸载旧包");
} else {
    fail("安装失败", [out]);
}

// ---------- 8. 启动 ----------
if (NO_LAUNCH) {
    log("launch", "已跳过 (--no-launch)");
    process.exit(0);
}

let component = ACTIVITY;
if (!component) {
    // CreateBcmNemoActivity 不导出，am start 拉不起来，所以问系统要 launcher 组件
    const r = adb(["shell", "cmd", "package", "resolve-activity", "--brief", PKG]);
    component = (r.out.match(/^[\w.]+\/[\w.$]+$/m) || [])[0] || "";
}
if (component) {
    log("launch", `am start -n ${component}`);
    const r = adb(["shell", "am", "start", "-n", component]);
    if (r.status !== 0 || /Error|Exception/i.test(r.out)) log("warn", `am start 输出：${r.out.trim()}`);
} else {
    log("launch", "未解析到 launcher 组件，改用 monkey");
    const r = adb(["shell", "monkey", "-p", PKG, "-c", "android.intent.category.LAUNCHER", "1"]);
    if (r.status !== 0) log("warn", `monkey 输出：${r.out.trim()}`);
}

log("hint", "崩溃日志（这台设备的 app 日志被系统吞掉，只看 crash 缓冲）：");
console.log(`        ${ADB} ${SERIAL ? `-s ${SERIAL} ` : ""}logcat -b crash -d -t 50`);
log("hint", "BN 注入日志：");
console.log(`        ${ADB} ${SERIAL ? `-s ${SERIAL} ` : ""}shell cat /sdcard/Android/data/${PKG}/files/bn_inject.log`);
log("done", `完成，总耗时 ${elapsed()}`);
