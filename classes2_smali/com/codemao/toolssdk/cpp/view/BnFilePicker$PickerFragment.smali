.class public final Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickerFragment;
.super Landroidx/fragment/app/Fragment;
.source "BnFilePicker.java"

# 无界面的结果接收 Fragment：借宿主 Activity 的 startActivityForResult 拿 SAF 选择结果，
# setRetainInstance(true) 后旋转/重建也不会丢结果。

.field private multiple:Z

.field private requestId:I

.field private webView:Landroid/webkit/WebView;

# direct methods
.method public constructor <init>()V
    .locals 0

    invoke-direct {p0}, Landroidx/fragment/app/Fragment;-><init>()V

    return-void
.end method

# virtual methods
.method public onActivityResult(IILandroid/content/Intent;)V
    .locals 8

    invoke-super {p0, p1, p2, p3}, Landroidx/fragment/app/Fragment;->onActivityResult(IILandroid/content/Intent;)V

    const v0, 0x4246

    if-ne p1, v0, :pick_ar_ret

    iget-object v0, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickerFragment;->webView:Landroid/webkit/WebView;

    iget v1, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickerFragment;->requestId:I

    if-eqz v0, :pick_ar_ret

    const/4 v2, -0x1

    if-ne p2, v2, :pick_ar_cancel

    if-eqz p3, :pick_ar_cancel

    new-instance v2, Ljava/util/ArrayList;

    invoke-direct {v2}, Ljava/util/ArrayList;-><init>()V

    invoke-virtual {p3}, Landroid/content/Intent;->getClipData()Landroid/content/ClipData;

    move-result-object v3

    iget-boolean v4, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickerFragment;->multiple:Z

    if-eqz v4, :pick_ar_after_clip

    if-eqz v3, :pick_ar_after_clip

    invoke-virtual {v3}, Landroid/content/ClipData;->getItemCount()I

    move-result v4

    const/4 v5, 0x0

    :pick_ar_clip_loop
    if-ge v5, v4, :pick_ar_after_clip

    invoke-virtual {v3, v5}, Landroid/content/ClipData;->getItemAt(I)Landroid/content/ClipData$Item;

    move-result-object v6

    invoke-virtual {v6}, Landroid/content/ClipData$Item;->getUri()Landroid/net/Uri;

    move-result-object v6

    if-eqz v6, :pick_ar_clip_next

    invoke-virtual {v2, v6}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :pick_ar_clip_next
    add-int/lit8 v5, v5, 0x1

    goto :pick_ar_clip_loop

    :pick_ar_after_clip
    invoke-virtual {v2}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v3

    if-eqz v3, :pick_ar_have_uris

    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v3

    if-eqz v3, :pick_ar_have_uris

    invoke-virtual {v2, v3}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :pick_ar_have_uris
    invoke-virtual {v2}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v3

    if-nez v3, :pick_ar_cancel

    invoke-virtual {p0}, Landroidx/fragment/app/Fragment;->getContext()Landroid/content/Context;

    move-result-object v3

    if-nez v3, :pick_ar_ctx_ok

    invoke-virtual {p0}, Landroidx/fragment/app/Fragment;->getActivity()Landroidx/fragment/app/FragmentActivity;

    move-result-object v3

    :pick_ar_ctx_ok
    if-eqz v3, :pick_ar_ctx_app

    invoke-virtual {v3}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object v3

    :pick_ar_ctx_app
    new-instance v4, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;

    invoke-direct {v4, v3, v0, v1, v2}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$ReadTask;-><init>(Landroid/content/Context;Landroid/webkit/WebView;ILjava/util/ArrayList;)V

    new-instance v5, Ljava/lang/Thread;

    invoke-direct {v5, v4}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V

    invoke-virtual {v5}, Ljava/lang/Thread;->start()V

    return-void

    :pick_ar_cancel
    invoke-static {v0, v1}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->nativeCancel(Landroid/webkit/WebView;I)V

    :pick_ar_ret
    return-void
.end method

# 调起系统文件选择器（在 UI 线程）
.method public startPick(Landroid/webkit/WebView;IZ)V
    .locals 4

    iput-object p1, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickerFragment;->webView:Landroid/webkit/WebView;

    iput p2, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickerFragment;->requestId:I

    iput-boolean p3, p0, Lcom/codemao/toolssdk/cpp/view/BnFilePicker$PickerFragment;->multiple:Z

    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.OPEN_DOCUMENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v1, "android.intent.category.OPENABLE"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "*/*"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    if-eqz p3, :sp_no_multi

    const-string v1, "android.intent.extra.ALLOW_MULTIPLE"

    const/4 v2, 0x1

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    :sp_no_multi

    :try_start
    const v1, 0x4246

    invoke-virtual {p0, v0, v1}, Landroidx/fragment/app/Fragment;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :sp_catch

    return-void

    :sp_catch
    move-exception v0

    invoke-static {v0}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    invoke-static {p1, p2, v0}, Lcom/codemao/toolssdk/cpp/view/BnFilePicker;->nativeReject(Landroid/webkit/WebView;ILjava/lang/String;)V

    return-void
.end method
