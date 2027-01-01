.class public final Lcom/codemao/toolssdk/cpp/view/BnFilePicker;
.super Ljava/lang/Object;
.source "BnFilePicker.java"

# 原生端实现 Android WebView 缺失的 window.showOpenFilePicker：
#   - install() 往 WebView 注入 JS 桥对象 __bnFilePicker
#   - injectNow() 注入标准 API 垫片（内部调用桥对象，桥对象再走原生文件选择器）
#   - 选择结果以 base64 传回页面，页面侧按标准 FileSystemFileHandle 形状构造 File
#
# 安卓不允许没有 Activity 的纯逻辑调起系统文件选择器，这里用无界面 Fragment
# 借宿主 Activity 的 startActivityForResult 拿 SAF 结果，不改 AndroidManifest。

# direct methods
.method public static install(Landroid/webkit/WebView;)V
    .locals 3

    if-eqz p0, :install_end

    :try_start
    new-instance v0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$Bridge;

    invoke-direct {v0, p0}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$Bridge;-><init>(Landroid/webkit/WebView;)V

    const-string v1, "__bnFilePicker"

    invoke-virtual {p0, v0, v1}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :install_catch

    goto :install_end

    :install_catch
    move-exception v0

    invoke-virtual {v0}, Ljava/lang/Throwable;->printStackTrace()V

    :install_end
    return-void
.end method

.method public static injectNow(Landroid/webkit/WebView;)V
    .locals 3

    if-eqz p0, :inject_end

    :try_start
    invoke-static {}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->shimJs()Ljava/lang/String;

    move-result-object v0

    const/4 v1, 0x0

    invoke-virtual {p0, v0, v1}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :inject_catch

    goto :inject_end

    :inject_catch
    move-exception v0

    :inject_end
    return-void
.end method

# 页面加载过程中多次补注入，避免首次 evaluate 落在旧文档上被导航清掉
.method public static scheduleInject(Landroid/webkit/WebView;)V
    .locals 4

    if-eqz p0, :sched_end

    new-instance v0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$InjectTask;

    invoke-direct {v0, p0}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$InjectTask;-><init>(Landroid/webkit/WebView;)V

    new-instance v1, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v2

    invoke-direct {v1, v2}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    const-wide/16 v2, 0x1f4

    invoke-virtual {v1, v0, v2, v3}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    const-wide/16 v2, 0x9c4

    invoke-virtual {v1, v0, v2, v3}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    const-wide/16 v2, 0x1770

    invoke-virtual {v1, v0, v2, v3}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    :sched_end
    return-void
.end method

.method private static deliver(Landroid/webkit/WebView;Ljava/lang/String;)V
    .locals 3

    if-eqz p0, :deliver_end

    if-eqz p1, :deliver_end

    new-instance v0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$DeliverTask;

    invoke-direct {v0, p0, p1}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$DeliverTask;-><init>(Landroid/webkit/WebView;Ljava/lang/String;)V

    new-instance v1, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v2

    invoke-direct {v1, v2}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    invoke-virtual {v1, v0}, Landroid/os/Handler;->post(Ljava/lang/Runnable;)Z

    :deliver_end
    return-void
.end method

.method public static nativeResolve(Landroid/webkit/WebView;ILorg/json/JSONArray;)V
    .locals 3

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, ";(function(){try{window.__bnFilePickerResolve("

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v1, ","

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    if-eqz p2, :resolve_null

    invoke-virtual {p2}, Lorg/json/JSONArray;->toString()Ljava/lang/String;

    move-result-object v1

    goto :resolve_append

    :resolve_null
    const-string v1, "null"

    :resolve_append
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, ")}catch(e){}})();"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {p0, v0}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->deliver(Landroid/webkit/WebView;Ljava/lang/String;)V

    return-void
.end method

.method public static nativeCancel(Landroid/webkit/WebView;I)V
    .locals 3

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, ";(function(){try{window.__bnFilePickerResolve("

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v1, ",null)}catch(e){}})();"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {p0, v0}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->deliver(Landroid/webkit/WebView;Ljava/lang/String;)V

    return-void
.end method

.method public static nativeReject(Landroid/webkit/WebView;ILjava/lang/String;)V
    .locals 3

    if-nez p2, :reject_msg

    const-string p2, "文件选择失败"

    :reject_msg
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, ";(function(){try{window.__bnFilePickerReject("

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v1, ","

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-static {p2}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, ")}catch(e){}})();"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {p0, v0}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->deliver(Landroid/webkit/WebView;Ljava/lang/String;)V

    return-void
.end method

.method public static getFragmentActivity(Landroid/content/Context;)Landroidx/fragment/app/FragmentActivity;
    .locals 2

    :fa_loop
    if-eqz p0, :fa_null

    instance-of v0, p0, Landroidx/fragment/app/FragmentActivity;

    if-nez v0, :fa_found

    instance-of v0, p0, Landroid/content/ContextWrapper;

    if-nez v0, :fa_unwrap

    goto :fa_null

    :fa_unwrap
    check-cast p0, Landroid/content/ContextWrapper;

    invoke-virtual {p0}, Landroid/content/ContextWrapper;->getBaseContext()Landroid/content/Context;

    move-result-object p0

    goto :fa_loop

    :fa_found
    check-cast p0, Landroidx/fragment/app/FragmentActivity;

    return-object p0

    :fa_null
    const/4 v0, 0x0

    return-object v0
.end method

# 在 UI 线程调起文件选择器（由 Bridge.pick 通过 Handler 切到主线程后进入）
.method public static startPick(Landroid/webkit/WebView;IZ)V
    .locals 5

    if-eqz p0, :pick_ret

    invoke-virtual {p0}, Landroid/webkit/WebView;->getContext()Landroid/content/Context;

    move-result-object v0

    invoke-static {v0}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->getFragmentActivity(Landroid/content/Context;)Landroidx/fragment/app/FragmentActivity;

    move-result-object v0

    if-eqz v0, :pick_no_activity

    invoke-virtual {v0}, Landroidx/fragment/app/FragmentActivity;->getSupportFragmentManager()Landroidx/fragment/app/FragmentManager;

    move-result-object v1

    const-string v2, "bn_file_picker"

    invoke-virtual {v1, v2}, Landroidx/fragment/app/FragmentManager;->findFragmentByTag(Ljava/lang/String;)Landroidx/fragment/app/Fragment;

    move-result-object v2

    if-nez v2, :pick_has_frag

    new-instance v2, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickerFragment;

    invoke-direct {v2}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickerFragment;-><init>()V

    const/4 v3, 0x1

    invoke-virtual {v2, v3}, Landroidx/fragment/app/Fragment;->setRetainInstance(Z)V

    invoke-virtual {v1}, Landroidx/fragment/app/FragmentManager;->beginTransaction()Landroidx/fragment/app/FragmentTransaction;

    move-result-object v3

    const-string v4, "bn_file_picker"

    invoke-virtual {v3, v2, v4}, Landroidx/fragment/app/FragmentTransaction;->add(Landroidx/fragment/app/Fragment;Ljava/lang/String;)Landroidx/fragment/app/FragmentTransaction;

    invoke-virtual {v3}, Landroidx/fragment/app/FragmentTransaction;->commitAllowingStateLoss()I

    invoke-virtual {v1}, Landroidx/fragment/app/FragmentManager;->executePendingTransactions()Z

    :pick_has_frag
    check-cast v2, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickerFragment;

    invoke-virtual {v2, p0, p1, p2}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickerFragment;->startPick(Landroid/webkit/WebView;IZ)V

    goto :pick_ret

    :pick_no_activity
    const-string v1, "当前页面不支持选择文件"

    invoke-static {p0, p1, v1}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->nativeReject(Landroid/webkit/WebView;ILjava/lang/String;)V

    :pick_ret
    return-void
.end method

.method public static queryName(Landroid/content/Context;Landroid/net/Uri;)Ljava/lang/String;
    .locals 7

    const/4 v0, 0x0

    const/4 v1, 0x0

    :try_start
    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v1

    move-object v2, p1

    const/4 v3, 0x0

    const/4 v4, 0x0

    const/4 v5, 0x0

    const/4 v6, 0x0

    invoke-virtual/range {v1 .. v6}, Landroid/content/ContentResolver;->query(Landroid/net/Uri;[Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;Ljava/lang/String;)Landroid/database/Cursor;

    move-result-object v1

    if-eqz v1, :try_end

    invoke-interface {v1}, Landroid/database/Cursor;->moveToFirst()Z

    move-result v2

    if-eqz v2, :try_end

    const-string v2, "_display_name"

    invoke-interface {v1, v2}, Landroid/database/Cursor;->getColumnIndex(Ljava/lang/String;)I

    move-result v2

    if-ltz v2, :try_end

    invoke-interface {v1, v2}, Landroid/database/Cursor;->getString(I)Ljava/lang/String;

    move-result-object v0
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :name_catch

    goto :name_after

    :name_catch
    move-exception v2

    :name_after
    if-eqz v1, :name_fallback

    invoke-interface {v1}, Landroid/database/Cursor;->close()V

    :name_fallback
    if-nez v0, :name_use

    invoke-virtual {p1}, Landroid/net/Uri;->getLastPathSegment()Ljava/lang/String;

    move-result-object v0

    if-nez v0, :name_use

    const-string v0, "file"

    :name_use
    return-object v0
.end method

.method public static readBase64(Landroid/content/Context;Landroid/net/Uri;)Ljava/lang/String;
    .locals 7

    invoke-virtual {p0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    invoke-virtual {v0, p1}, Landroid/content/ContentResolver;->openInputStream(Landroid/net/Uri;)Ljava/io/InputStream;

    move-result-object v1

    if-nez v1, :read_has_in

    new-instance v0, Ljava/io/IOException;

    const-string v2, "无法打开文件"

    invoke-direct {v0, v2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0

    :read_has_in
    new-instance v2, Ljava/io/ByteArrayOutputStream;

    invoke-direct {v2}, Ljava/io/ByteArrayOutputStream;-><init>()V

    const/16 v3, 0x2000

    new-array v3, v3, [B

    const/4 v4, 0x0

    :read_loop
    invoke-virtual {v1, v3}, Ljava/io/InputStream;->read([B)I

    move-result v5

    if-lez v5, :read_done

    add-int/2addr v4, v5

    const v6, 0x2000000

    if-gt v4, v6, :read_too_big

    const/4 v6, 0x0

    invoke-virtual {v2, v3, v6, v5}, Ljava/io/ByteArrayOutputStream;->write([BII)V

    goto :read_loop

    :read_too_big
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V

    new-instance v0, Ljava/io/IOException;

    const-string v2, "文件过大"

    invoke-direct {v0, v2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0

    :read_done
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V

    invoke-virtual {v2}, Ljava/io/ByteArrayOutputStream;->toByteArray()[B

    move-result-object v0

    const/4 v1, 0x2

    invoke-static {v0, v1}, Landroid/util/Base64;->encodeToString([BI)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public static shimJs()Ljava/lang/String;
    .locals 1

    const-string v0, "(function () {\n    try {\n        var br = window.__bnFilePicker;\n        if (!br) return;\n        if (window.__bnFilePickerShim) return;\n        window.__bnFilePickerShim = 1;\n        var seq = 0;\n        var pending = {};\n\n        function makeError(message, name) {\n            try {\n                return new DOMException(message, name);\n            } catch (e) {\n                var err = new Error(message);\n                err.name = name;\n                return err;\n            }\n        }\n\n        function decodeFile(data) {\n            var bin = atob(data.base64 || \"\");\n            var len = bin.length;\n            var bytes = new Uint8Array(len);\n            for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);\n            return new File([bytes], data.name || \"file\", {\n                type: data.type || \"\",\n                lastModified: data.lastModified || Date.now(),\n            });\n        }\n\n        function makeHandle(data) {\n            var cached = null;\n            return {\n                kind: \"file\",\n                name: data.name || \"file\",\n                getFile: function () {\n                    try {\n                        if (!cached) cached = decodeFile(data);\n                        return Promise.resolve(cached);\n                    } catch (e) {\n                        return Promise.reject(e);\n                    }\n                },\n                isSameEntry: function (other) {\n                    return Promise.resolve(!!other && other.name === data.name);\n                },\n                queryPermission: function () {\n                    return Promise.resolve(\"granted\");\n                },\n                requestPermission: function () {\n                    return Promise.resolve(\"granted\");\n                },\n                createWritable: function () {\n                    return Promise.reject(makeError(\"\u4e0d\u652f\u6301\u5199\u5165\", \"NotAllowedError\"));\n                },\n            };\n        }\n\n        window.__bnFilePickerResolve = function (id, files) {\n            var p = pending[id];\n            if (!p) return;\n            delete pending[id];\n            if (!files) {\n                p.reject(makeError(\"\u7528\u6237\u53d6\u6d88\u4e86\u6587\u4ef6\u9009\u62e9\", \"AbortError\"));\n                return;\n            }\n            try {\n                p.resolve(\n                    files.map(function (f) {\n                        return makeHandle(f);\n                    }),\n                );\n            } catch (e) {\n                p.reject(e);\n            }\n        };\n\n        window.__bnFilePickerReject = function (id, message) {\n            var p = pending[id];\n            if (!p) return;\n            delete pending[id];\n            p.reject(makeError(String(message || \"\u6587\u4ef6\u9009\u62e9\u5931\u8d25\"), \"NotReadableError\"));\n        };\n\n        var showOpenFilePicker = function (options) {\n            options = options || {};\n            var multiple = !!options.multiple;\n            return new Promise(function (resolve, reject) {\n                var id = ++seq;\n                pending[id] = { resolve: resolve, reject: reject, multiple: multiple };\n                try {\n                    br.pick(id, JSON.stringify({ multiple: multiple }));\n                } catch (e) {\n                    delete pending[id];\n                    reject(makeError(\"\u65e0\u6cd5\u6253\u5f00\u6587\u4ef6\u9009\u62e9\u5668: \" + ((e && e.message) || e), \"AbortError\"));\n                }\n            });\n        };\n\n        try {\n            Object.defineProperty(window, \"showOpenFilePicker\", {\n                value: showOpenFilePicker,\n                writable: true,\n                configurable: true,\n                enumerable: false,\n            });\n        } catch (e) {\n            try {\n                window.showOpenFilePicker = showOpenFilePicker;\n            } catch (e2) {}\n        }\n    } catch (e) {}\n})();\n"

    return-object v0
.end method
