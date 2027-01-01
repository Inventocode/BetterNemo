.class public final Lcom/codemao/toolssdk/cpp/view/BnFilePicker$InjectTask;
.super Ljava/lang/Object;
.source "BnFilePicker.java"

.implements Ljava/lang/Runnable;

.field private final webView:Landroid/webkit/WebView;

# direct methods
.method public constructor <init>(Landroid/webkit/WebView;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$InjectTask;->webView:Landroid/webkit/WebView;

    return-void
.end method

# virtual methods
.method public run()V
    .locals 1

    iget-object v0, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$InjectTask;->webView:Landroid/webkit/WebView;

    invoke-static {v0}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->injectNow(Landroid/webkit/WebView;)V

    return-void
.end method
