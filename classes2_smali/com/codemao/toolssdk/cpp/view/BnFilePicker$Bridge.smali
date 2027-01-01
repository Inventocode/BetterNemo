.class public final Lcom/codemao/toolssdk/cpp/view/BnFilePicker$Bridge;
.super Ljava/lang/Object;
.source "BnFilePicker.java"

.field private final webView:Landroid/webkit/WebView;

# direct methods
.method public constructor <init>(Landroid/webkit/WebView;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$Bridge;->webView:Landroid/webkit/WebView;

    return-void
.end method

# virtual methods
# JS 侧 window.__bnFilePicker.pick(requestId, optionsJson)
.method public pick(ILjava/lang/String;)V
    .locals 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    const/4 v0, 0x0

    :try_start
    if-eqz p2, :pick_parsed

    new-instance v1, Lorg/json/JSONObject;

    invoke-direct {v1, p2}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    const-string v2, "multiple"

    invoke-virtual {v1, v2, v0}, Lorg/json/JSONObject;->optBoolean(Ljava/lang/String;Z)Z

    move-result v0

    goto :pick_parsed
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :pick_catch

    :pick_catch
    move-exception v1

    :pick_parsed
    new-instance v1, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v2

    invoke-direct {v1, v2}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    new-instance v2, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickTask;

    iget-object v3, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$Bridge;->webView:Landroid/webkit/WebView;

    invoke-direct {v2, v3, p1, v0}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickTask;-><init>(Landroid/webkit/WebView;IZ)V

    invoke-virtual {v1, v2}, Landroid/os/Handler;->post(Ljava/lang/Runnable;)Z

    return-void
.end method
