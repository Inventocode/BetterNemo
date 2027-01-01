.class public final Lcom/codemao/toolssdk/cpp/view/BnInjectTask;
.super Ljava/lang/Object;
.source "BnInjectTask.java"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field private final url:Ljava/lang/String;
.field private final webView:Landroid/webkit/WebView;


# direct methods
.method public constructor <init>(Landroid/webkit/WebView;Ljava/lang/String;)V
    .registers 3

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/codemao/toolssdk/cpp/view/BnInjectTask;->webView:Landroid/webkit/WebView;

    iput-object p2, p0, Lcom/codemao/toolssdk/cpp/view/BnInjectTask;->url:Ljava/lang/String;

    return-void
.end method


# virtual methods
# 兜底路径: 主线程 Handler 延时调用, 用 bootJs() 在页面里补注入
.method public run()V
    .registers 6

    :try_start
    iget-object v0, p0, Lcom/codemao/toolssdk/cpp/view/BnInjectTask;->webView:Landroid/webkit/WebView;

    if-eqz v0, :bn_task_end

    # 同时补注入 showOpenFilePicker 垫片（幂等）
    invoke-static {v0}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->injectNow(Landroid/webkit/WebView;)V

    invoke-static {}, Lcom/codemao/toolssdk/cpp/view/BnCloudInject;->bootJs()Ljava/lang/String;

    move-result-object v1

    const/4 v3, 0x0

    invoke-virtual {v0, v1, v3}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    :bn_task_end
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :bn_task_catch

    return-void

    :bn_task_catch
    move-exception v0

    return-void
.end method
