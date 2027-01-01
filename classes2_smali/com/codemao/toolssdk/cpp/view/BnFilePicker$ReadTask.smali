.class public final Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;
.super Ljava/lang/Object;
.source "BnFilePicker.java"

.implements Ljava/lang/Runnable;

.field private final context:Landroid/content/Context;

.field private final requestId:I

.field private final uris:Ljava/util/ArrayList;

.field private final webView:Landroid/webkit/WebView;

# direct methods
.method public constructor <init>(Landroid/content/Context;Landroid/webkit/WebView;ILjava/util/ArrayList;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;->context:Landroid/content/Context;

    iput-object p2, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;->webView:Landroid/webkit/WebView;

    iput p3, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;->requestId:I

    iput-object p4, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;->uris:Ljava/util/ArrayList;

    return-void
.end method

# virtual methods
.method public run()V
    .locals 8

    :try_start
    new-instance v0, Lorg/json/JSONArray;

    invoke-direct {v0}, Lorg/json/JSONArray;-><init>()V

    iget-object v1, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;->uris:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->size()I

    move-result v1

    const/4 v2, 0x0

    :read_loop
    if-ge v2, v1, :read_done

    iget-object v3, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;->uris:Ljava/util/ArrayList;

    invoke-virtual {v3, v2}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Landroid/net/Uri;

    iget-object v4, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;->context:Landroid/content/Context;

    invoke-static {v4, v3}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->queryName(Landroid/content/Context;Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v4

    iget-object v5, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;->context:Landroid/content/Context;

    invoke-static {v5, v3}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->readBase64(Landroid/content/Context;Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v5

    iget-object v6, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;->context:Landroid/content/Context;

    invoke-virtual {v6}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v6

    invoke-virtual {v6, v3}, Landroid/content/ContentResolver;->getType(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v6

    if-nez v6, :read_type_ok

    const-string v6, ""

    :read_type_ok
    new-instance v3, Lorg/json/JSONObject;

    invoke-direct {v3}, Lorg/json/JSONObject;-><init>()V

    const-string v7, "name"

    invoke-virtual {v3, v7, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v7, "type"

    invoke-virtual {v3, v7, v6}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v7, "base64"

    invoke-virtual {v3, v7, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v0, v3}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    add-int/lit8 v2, v2, 0x1

    goto :read_loop

    :read_done
    iget-object v1, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;->webView:Landroid/webkit/WebView;

    iget v2, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;->requestId:I

    invoke-static {v1, v2, v0}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->nativeResolve(Landroid/webkit/WebView;ILorg/json/JSONArray;)V
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :read_catch

    goto :read_end

    :read_catch
    move-exception v0

    iget-object v1, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;->webView:Landroid/webkit/WebView;

    iget v2, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;->requestId:I

    invoke-static {v0}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    invoke-static {v1, v2, v0}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->nativeReject(Landroid/webkit/WebView;ILjava/lang/String;)V

    :read_end
    return-void
.end method
