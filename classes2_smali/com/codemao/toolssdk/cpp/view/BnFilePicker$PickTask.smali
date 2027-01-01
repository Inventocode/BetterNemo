.class public final Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickTask;
.super Ljava/lang/Object;
.source "BnFilePicker.java"

.implements Ljava/lang/Runnable;

.field private final multiple:Z

.field private final requestId:I

.field private final webView:Landroid/webkit/WebView;

# direct methods
.method public constructor <init>(Landroid/webkit/WebView;IZ)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickTask;->webView:Landroid/webkit/WebView;

    iput p2, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickTask;->requestId:I

    iput-boolean p3, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickTask;->multiple:Z

    return-void
.end method

# virtual methods
.method public run()V
    .locals 3

    iget-object v0, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickTask;->webView:Landroid/webkit/WebView;

    iget v1, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickTask;->requestId:I

    iget-boolean v2, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickTask;->multiple:Z

    invoke-static {v0, v1, v2}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->startPick(Landroid/webkit/WebView;IZ)V

    return-void
.end method
