.class public final Lcom/codemao/nemo/activity/BnCuelSettings$Work;
.super Ljava/lang/Object;
.source "BnCuelSettings.java"
.implements Ljava/lang/Runnable;

# 后台任务：先在工作线程做网络 / 文件操作，再把同一实例 post 回主线程更新 UI。

.field activity:Landroid/app/Activity;
.field doSync:Z
.field uiPhase:Z
.field state:I
.field localText:Ljava/lang/String;
.field cloudText:Ljava/lang/String;

.method public constructor <init>(Landroid/app/Activity;Z)V
    .locals 1

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V
    iput-object p1, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->activity:Landroid/app/Activity;
    iput-boolean p2, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->doSync:Z
    const/4 v0, 0x0
    iput-boolean v0, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->uiPhase:Z
    return-void
.end method

.method public run()V
    .locals 7

    iget-boolean v0, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->uiPhase:Z
    if-nez v0, :ui_phase

    # ---------- 工作线程阶段 ----------
    const/4 v0, 0x0
    const/4 v1, 0x0
    const/4 v2, 0x0

    iget-boolean v3, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->doSync:Z
    if-nez v3, :bg_cloud

    # 仅检查云端版本
    iget-object v3, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->activity:Landroid/app/Activity;
    invoke-static {v3}, Lcom/codemao/nemo/activity/BnCuelSettings;->cloudInfo(Landroid/content/Context;)Ljava/lang/String;
    move-result-object v2
    goto :bg_done

    :bg_cloud
    iget-object v3, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->activity:Landroid/app/Activity;
    invoke-static {v3}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->sync(Landroid/content/Context;)Ljava/lang/String;
    move-result-object v3
    if-nez v3, :sync_fail

    # 同步成功
    const/4 v1, 0x1
    iget-object v4, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->activity:Landroid/app/Activity;
    invoke-static {v4}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->localInfo(Landroid/content/Context;)Ljava/lang/String;
    move-result-object v4
    new-instance v5, Ljava/lang/StringBuilder;
    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V
    const-string/jumbo v6, "本地 "
    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v0

    iget-object v4, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->activity:Landroid/app/Activity;
    invoke-static {v4}, Lcom/codemao/nemo/activity/BnCuelSettings;->cloudInfo(Landroid/content/Context;)Ljava/lang/String;
    move-result-object v2
    goto :bg_done

    :sync_fail
    const/4 v1, 0x2
    new-instance v4, Ljava/lang/StringBuilder;
    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V
    const-string/jumbo v5, "同步失败："
    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v2

    :bg_done
    iput-object v0, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->localText:Ljava/lang/String;
    iput-object v2, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->cloudText:Ljava/lang/String;
    iput v1, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->state:I
    const/4 v3, 0x1
    iput-boolean v3, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->uiPhase:Z

    iget-object v3, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->activity:Landroid/app/Activity;
    invoke-virtual {v3, p0}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V
    return-void

    # ---------- 主线程阶段：刷新 UI ----------
    :ui_phase
    iget-object v0, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->activity:Landroid/app/Activity;
    iget-object v1, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->localText:Ljava/lang/String;
    iget-object v2, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->cloudText:Ljava/lang/String;
    iget v3, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->state:I
    invoke-static {v0, v1, v2, v3}, Lcom/codemao/nemo/activity/BnCuelSettings;->applyUi(Landroid/app/Activity;Ljava/lang/String;Ljava/lang/String;I)V

    iget v3, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->state:I
    if-eqz v3, :ui_done

    iget-object v0, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->activity:Landroid/app/Activity;
    iget v3, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->state:I
    const/4 v4, 0x1
    if-ne v3, v4, :ui_fail

    const/4 v3, 0x1
    const-string/jumbo v4, "CUEL 已同步"
    goto :toast

    :ui_fail
    const/4 v3, 0x1
    iget-object v4, p0, Lcom/codemao/nemo/activity/BnCuelSettings$Work;->cloudText:Ljava/lang/String;

    :toast
    invoke-static {v0, v4, v3}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;
    move-result-object v0
    invoke-virtual {v0}, Landroid/widget/Toast;->show()V

    :ui_done
    return-void
.end method
