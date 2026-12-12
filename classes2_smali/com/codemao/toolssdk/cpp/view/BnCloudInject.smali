.class public final Lcom/codemao/toolssdk/cpp/view/BnCloudInject;
.super Ljava/lang/Object;
.source "BnCloudInject.java"


# direct methods
.method private constructor <init>()V
    .registers 1

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

# 追踪: 追加一行到 /sdcard/Android/data/<pkg>/files/bn_inject.log
# 该设备的 app 日志被系统屏蔽(logcat 里该 pid 一条都没有)，因此不能依赖 Log。
.method public static trace(Landroid/content/Context;Ljava/lang/String;)V
    .registers 10

    :try_start
    new-instance v1, Ljava/io/File;

    const-string v0, "/sdcard/Android/data/com.codemao.nemo/files/bn_inject.log"

    invoke-direct {v1, v0}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1}, Ljava/io/File;->getParentFile()Ljava/io/File;

    move-result-object v2

    if-eqz v2, :dir_ok

    invoke-virtual {v2}, Ljava/io/File;->mkdirs()Z

    :dir_ok
    invoke-virtual {v1}, Ljava/io/File;->length()J

    move-result-wide v2

    const-wide/32 v4, 0x80000

    cmp-long v0, v2, v4

    if-gtz v0, :trace_end

    new-instance v6, Ljava/io/FileOutputStream;

    const/4 v7, 0x1

    invoke-direct {v6, v1, v7}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;Z)V

    invoke-virtual {p1}, Ljava/lang/String;->getBytes()[B

    move-result-object v7

    invoke-virtual {v6, v7}, Ljava/io/OutputStream;->write([B)V

    const-string v7, "\n"

    invoke-virtual {v7}, Ljava/lang/String;->getBytes()[B

    move-result-object v7

    invoke-virtual {v6, v7}, Ljava/io/OutputStream;->write([B)V

    invoke-virtual {v6}, Ljava/io/OutputStream;->close()V

    :trace_end
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :trace_catch

    return-void

    :trace_catch
    move-exception v0

    return-void
.end method

# trace(prefix + value)
.method public static tracep(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;)V
    .registers 5

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-static {p0, v1}, Lcom/codemao/toolssdk/cpp/view/BnCloudInject;->trace(Landroid/content/Context;Ljava/lang/String;)V

    return-void
.end method

# X5(TBS) 的 WebView 有独立调试开关; 类来自 classes3.dex, 失败就静默跳过
.method public static tbsDebug()V
    .registers 2

    :try_start
    const/4 v0, 0x1

    invoke-static {v0}, Lcom/tencent/smtt/sdk/WebView;->setWebContentsDebuggingEnabled(Z)V
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :tbs_catch

    return-void

    :tbs_catch
    move-exception v0

    return-void
.end method

# 把 BnCuelJs 里内嵌的压缩版 CUELoader 包成 WebResourceResponse
# 只设 Cache-Control: no-store, 保证每次页面加载都重新走拦截, 不会被 WebView 缓存住
.method public static cuel()Landroid/webkit/WebResourceResponse;
    .registers 14

    :try_start
    invoke-static {}, Lcom/codemao/toolssdk/cpp/view/BnCuelJs;->js()Ljava/lang/String;

    move-result-object v0

    const-string v9, "utf-8"

    invoke-virtual {v0, v9}, Ljava/lang/String;->getBytes(Ljava/lang/String;)[B

    move-result-object v0

    new-instance v13, Ljava/io/ByteArrayInputStream;

    invoke-direct {v13, v0}, Ljava/io/ByteArrayInputStream;-><init>([B)V

    const-string v8, "application/javascript"

    const/16 v10, 0xc8

    const-string v11, "OK"

    new-instance v12, Ljava/util/HashMap;

    invoke-direct {v12}, Ljava/util/HashMap;-><init>()V

    const-string v0, "Cache-Control"

    const-string v1, "no-store"

    invoke-interface {v12, v0, v1}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    const-string v0, "Content-Type"

    const-string v1, "application/javascript; charset=utf-8"

    invoke-interface {v12, v0, v1}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    new-instance v7, Landroid/webkit/WebResourceResponse;

    invoke-direct/range {v7 .. v13}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V

    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :cuel_catch

    return-object v7

    :cuel_catch
    move-exception v0

    const/4 v7, 0x0

    return-object v7
.end method

# 引导脚本(document-start 兜底路径):
# 1) 记录页面已有 <script src> 的真实 URL 与顺序, 并从 DOM 摘除, 阻止其继续执行
# 2) 严格串行: 先等 cuel.min.js 完整加载并执行完, 再按记录顺序逐个回放原始脚本
# 3) 只摘除 script 节点, 其余 DOM/样式/CSS 链接保持原样
# readyState 已不是 loading 时(原始脚本早已执行完), 绝不回放, 否则会二次初始化导致白屏
.method public static bootJs()Ljava/lang/String;
    .registers 2

    const-string v0, "(function(){var C='https://cue-p.pages.dev/cuel.min.js',d=document;if(window.__CUE_BOOT){return}window.__CUE_BOOT=1;function eruda(){try{if(window.__ERUDA_ON){return}window.__ERUDA_ON=1;var e=d.createElement('script');e.src='https://cdn.jsdelivr.net/npm/eruda';e.onload=function(){try{window.eruda&&window.eruda.init()}catch(x){}};(d.body||d.documentElement).appendChild(e)}catch(x){}};function load(s,t){return new Promise(function(res){var e=d.createElement('script');if(t){e.type=t}e.onload=res;e.onerror=res;e.src=s;(d.head||d.documentElement).appendChild(e)})};(async function(){try{if(d.readyState!=='loading'){await load(C);window.__CUE_INJ=1;return}var n=d.querySelectorAll('script[src]'),o=[],i,e;for(i=0;i<n.length;i++){e=n[i];if(e.defer||e.async){if(e.src.indexOf('cue-p.pages.dev')<0){o.push({s:e.src,t:e.type})};e.parentNode.removeChild(e)}}await load(C);window.__CUE_INJ=1;for(i=0;i<o.length;i++){await load(o[i].s,o[i].t)}window.__CUE_DONE=1}catch(x){window.__CUE_INJ=-2}})();eruda();})()"

    return-object v0
.end method

# onPageFinished 兜底: 页面加载完成后直接用 evaluateJavascript 注入
# 适用于 file:// 主文档(Chromium 不为 file:// 主文档调用 shouldInterceptRequest)
.method public static onLoaded(Landroid/content/Context;Landroid/webkit/WebView;Ljava/lang/String;)V
    .registers 7

    if-eqz p1, :loaded_end

    if-eqz p2, :loaded_end

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "finish "

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-static {p0, v1}, Lcom/codemao/toolssdk/cpp/view/BnCloudInject;->trace(Landroid/content/Context;Ljava/lang/String;)V

    const-string v1, "codemao.cn/editor"

    invoke-virtual {p2, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v1

    if-nez v1, :do_inject

    const-string v1, "codemao.com/editor"

    invoke-virtual {p2, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v1

    if-nez v1, :do_inject

    goto :loaded_end

    :do_inject
    invoke-static {}, Lcom/codemao/toolssdk/cpp/view/BnCloudInject;->bootJs()Ljava/lang/String;

    move-result-object v2

    const/4 v3, 0x0

    invoke-virtual {p1, v2, v3}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    const-string v3, "evaluateJavascript done"

    invoke-static {p0, v3}, Lcom/codemao/toolssdk/cpp/view/BnCloudInject;->trace(Landroid/content/Context;Ljava/lang/String;)V

    :loaded_end
    return-void
.end method

.method public static inject(Landroid/content/Context;Ljava/lang/String;)Landroid/webkit/WebResourceResponse;
    .registers 16

    const/4 v7, 0x0

    if-eqz p1, :bn_abort

    # 内嵌脚本: 页面请求 /cuel.min.js 时直接由本进程返回, 不走云端
    const-string v1, "/cuel.min.js"

    invoke-virtual {p1, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v3

    if-eqz v3, :bn_not_cuel

    invoke-static {}, Lcom/codemao/toolssdk/cpp/view/BnCloudInject;->cuel()Landroid/webkit/WebResourceResponse;

    move-result-object v7

    return-object v7

    :bn_not_cuel

    const-string v1, "codemao.cn/editor"

    invoke-virtual {p1, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v3

    if-nez v3, :bn_host_ok

    const-string v1, "codemao.com/editor"

    invoke-virtual {p1, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v3

    :bn_host_ok
    if-eqz v3, :bn_abort

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "hit "

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-static {p0, v1}, Lcom/codemao/toolssdk/cpp/view/BnCloudInject;->trace(Landroid/content/Context;Ljava/lang/String;)V

    const-string v1, "playerType=2"

    invoke-virtual {p1, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v3

    if-eqz v3, :bn_abort

    :try_start
    new-instance v0, Ljava/net/URL;

    invoke-direct {v0, p1}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object v0

    check-cast v0, Ljava/net/HttpURLConnection;

    const/16 v2, 0x3a98

    invoke-virtual {v0, v2}, Ljava/net/URLConnection;->setConnectTimeout(I)V

    invoke-virtual {v0, v2}, Ljava/net/URLConnection;->setReadTimeout(I)V

    const/4 v2, 0x1

    invoke-virtual {v0, v2}, Ljava/net/HttpURLConnection;->setInstanceFollowRedirects(Z)V

    const-string v1, "GET"

    invoke-virtual {v0, v1}, Ljava/net/HttpURLConnection;->setRequestMethod(Ljava/lang/String;)V

    const-string v1, "User-Agent"

    const-string v2, "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"

    invoke-virtual {v0, v1, v2}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    const-string v1, "Accept"

    const-string v2, "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"

    invoke-virtual {v0, v1, v2}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    const-string v1, "Accept-Encoding"

    const-string v2, "identity"

    invoke-virtual {v0, v1, v2}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    invoke-static {}, Landroid/webkit/CookieManager;->getInstance()Landroid/webkit/CookieManager;

    move-result-object v1

    invoke-virtual {v1, p1}, Landroid/webkit/CookieManager;->getCookie(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    if-eqz v5, :bn_no_cookie

    const-string v1, "Cookie"

    invoke-virtual {v0, v1, v5}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    :bn_no_cookie
    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v2

    const/16 v1, 0xc8

    if-eq v2, v1, :bn_code_ok

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "abort http "

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-static {v2}, Ljava/lang/String;->valueOf(I)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-static {p0, v1}, Lcom/codemao/toolssdk/cpp/view/BnCloudInject;->trace(Landroid/content/Context;Ljava/lang/String;)V

    goto :bn_abort

    :bn_code_ok
    invoke-virtual {v0}, Ljava/net/URLConnection;->getURL()Ljava/net/URL;

    move-result-object v1

    invoke-virtual {v1}, Ljava/net/URL;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {p1, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :bn_redirect_ok

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "abort redirect "

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-static {p0, v1}, Lcom/codemao/toolssdk/cpp/view/BnCloudInject;->trace(Landroid/content/Context;Ljava/lang/String;)V

    goto :bn_abort

    :bn_redirect_ok
    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v4

    new-instance v1, Ljava/util/Scanner;

    const-string v2, "UTF-8"

    invoke-direct {v1, v4, v2}, Ljava/util/Scanner;-><init>(Ljava/io/InputStream;Ljava/lang/String;)V

    const-string v2, "\\A"

    invoke-virtual {v1, v2}, Ljava/util/Scanner;->useDelimiter(Ljava/lang/String;)Ljava/util/Scanner;

    invoke-virtual {v1}, Ljava/util/Scanner;->next()Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v1}, Ljava/util/Scanner;->close()V

    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->disconnect()V

    invoke-virtual {v5}, Ljava/lang/String;->length()I

    move-result v2

    const/16 v1, 0x64

    if-ge v2, v1, :bn_body_ok

    goto :bn_abort

    :bn_body_ok
    const-string v1, "<head>"

    invoke-virtual {v5, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v2

    if-eqz v2, :bn_no_anchor

    const-string v2, "<head><script>window.__CUE_BOOT=1</script><script src=\"https://cue-p.pages.dev/cuel.min.js\" onload=\"window.__CUE_INJ=1\" onerror=\"window.__CUE_INJ=-1\"></script><script>(function(){try{if(window.__ERUDA_ON){return}window.__ERUDA_ON=1;var d=document,e=d.createElement('script');e.src='https://cdn.jsdelivr.net/npm/eruda';e.onload=function(){try{window.eruda&&window.eruda.init()}catch(x){}};(d.body||d.documentElement).appendChild(e)}catch(x){}})()</script>"

    invoke-virtual {v5, v1, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object v5

    goto :bn_build

    :bn_no_anchor
    const-string v1, "abort no head anchor"

    invoke-static {p0, v1}, Lcom/codemao/toolssdk/cpp/view/BnCloudInject;->trace(Landroid/content/Context;Ljava/lang/String;)V

    goto :bn_abort

    :bn_build
    const-string v8, "text/html"

    const-string v9, "utf-8"

    invoke-virtual {v5, v9}, Ljava/lang/String;->getBytes(Ljava/lang/String;)[B

    move-result-object v5

    new-instance v13, Ljava/io/ByteArrayInputStream;

    invoke-direct {v13, v5}, Ljava/io/ByteArrayInputStream;-><init>([B)V

    const/16 v10, 0xc8

    const-string v11, "OK"

    new-instance v12, Ljava/util/HashMap;

    invoke-direct {v12}, Ljava/util/HashMap;-><init>()V

    const-string v1, "Cache-Control"

    const-string v2, "no-store"

    invoke-interface {v12, v1, v2}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    const-string v1, "Content-Type"

    const-string v2, "text/html; charset=utf-8"

    invoke-interface {v12, v1, v2}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    new-instance v7, Landroid/webkit/WebResourceResponse;

    invoke-direct/range {v7 .. v13}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V

    const-string v1, "ok injected"

    invoke-static {p0, v1}, Lcom/codemao/toolssdk/cpp/view/BnCloudInject;->trace(Landroid/content/Context;Ljava/lang/String;)V

    return-object v7

    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :bn_catch

    :bn_abort
    const/4 v7, 0x0

    return-object v7

    :bn_catch
    move-exception v1

    invoke-static {v1}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v1

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "error "

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-static {p0, v1}, Lcom/codemao/toolssdk/cpp/view/BnCloudInject;->trace(Landroid/content/Context;Ljava/lang/String;)V

    const/4 v7, 0x0

    return-object v7
.end method
