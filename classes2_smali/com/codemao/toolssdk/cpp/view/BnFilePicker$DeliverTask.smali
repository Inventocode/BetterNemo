.class public final Lcom/codemao/toolssdk/cpp/view/BnFilePicker$DeliverTask;
.super Ljava/lang/Object;
.source "BnFilePicker.java"

.implements Ljava/lang/Runnable;

.field private final script:Ljava/lang/String;

.field private final webView:Landroid/webkit/WebView;

# direct methods
.method public constructor <init>(Landroid/webkit/WebView;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$DeliverTask;->webView:Landroid/webkit/WebView;

    iput-object p2, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$DeliverTask;->script:Ljava/lang/String;

    return-void
.end method

# virtual methods
.method public run()V
    .locals 3

    :try_start
    iget-object v0, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$DeliverTask;->webView:Landroid/webkit/WebView;

    iget-object v1, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$DeliverTask;->script:Ljava/lang/String;

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :deliver_catch

    return-void

    :deliver_catch
    move-exception v0

    return-void
.end method
