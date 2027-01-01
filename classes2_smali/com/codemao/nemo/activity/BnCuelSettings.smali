.class public final Lcom/codemao/nemo/activity/BnCuelSettings;
.super Ljava/lang/Object;
.source "BnCuelSettings.java"
.implements Landroid/view/View$OnClickListener;

# 原生设置页（SettingActivity）里的「CUEL 扩展引擎」卡片：
# 在「应用版本」卡片之后插入一张同风格卡片，展示本地 / 云端脚本版本，
# 右侧「同步」按钮从 https://cue-p.pages.dev 拉取 cuel.min.js 并落盘。

.method public constructor <init>()V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method private static dp(Landroid/content/Context;F)I
    .locals 2

    invoke-virtual {p0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;
    move-result-object v0
    invoke-virtual {v0}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;
    move-result-object v0
    iget v1, v0, Landroid/util/DisplayMetrics;->density:F
    mul-float/2addr p1, v1
    const/high16 v1, 0x3f000000
    add-float/2addr p1, v1
    float-to-int v0, p1
    return v0
.end method

.method public static attach(Landroid/app/Activity;)V
    .locals 15

    :try_start
    const v0, 0x7f0a0669
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;
    move-result-object v0
    if-eqz v0, :bail

    invoke-virtual {v0}, Landroid/view/View;->getParent()Landroid/view/ViewParent;
    move-result-object v1
    instance-of v2, v1, Landroid/view/ViewGroup;
    if-eqz v2, :bail
    check-cast v1, Landroid/view/ViewGroup;
    move-object v2, v1

    # 卡片容器：与其它设置项同款（bg_setting_card / 20dp 边距 / 20dp 内边距 / 1dp elevation）
    new-instance v3, Landroid/widget/RelativeLayout;
    invoke-direct {v3, p0}, Landroid/widget/RelativeLayout;-><init>(Landroid/content/Context;)V

    new-instance v4, Landroid/widget/LinearLayout$LayoutParams;
    const/4 v5, -0x1
    const/4 v6, -0x2
    invoke-direct {v4, v5, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v5, 0x41200000
    invoke-static {p0, v5}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v5
    iput v5, v4, Landroid/view/ViewGroup$MarginLayoutParams;->topMargin:I

    const/high16 v5, 0x41a00000
    invoke-static {p0, v5}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v5
    invoke-virtual {v4, v5}, Landroid/view/ViewGroup$MarginLayoutParams;->setMarginStart(I)V

    const/high16 v5, 0x41a00000
    invoke-static {p0, v5}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v5
    invoke-virtual {v4, v5}, Landroid/view/ViewGroup$MarginLayoutParams;->setMarginEnd(I)V

    invoke-virtual {v3, v4}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    const v5, 0x7f0800d1
    invoke-virtual {v3, v5}, Landroid/view/View;->setBackgroundResource(I)V

    const/high16 v5, 0x41a00000
    invoke-static {p0, v5}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v5
    invoke-virtual {v3, v5, v5, v5, v5}, Landroid/view/View;->setPadding(IIII)V

    const/high16 v5, 0x3f800000
    invoke-static {p0, v5}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v5
    int-to-float v5, v5
    invoke-virtual {v3, v5}, Landroid/view/View;->setElevation(F)V

    # 图标：紫色圆底 + 白色立方体（与同页彩色圆形图标一致）
    new-instance v4, Landroid/widget/ImageView;
    invoke-direct {v4, p0}, Landroid/widget/ImageView;-><init>(Landroid/content/Context;)V

    const v5, 0x7f7a0001
    invoke-virtual {v4, v5}, Landroid/view/View;->setId(I)V

    const v5, 0x7f0e0040
    invoke-virtual {v4, v5}, Landroid/widget/ImageView;->setImageResource(I)V

    const/4 v5, -0x1
    invoke-virtual {v4, v5}, Landroid/widget/ImageView;->setColorFilter(I)V

    new-instance v5, Landroid/graphics/drawable/GradientDrawable;
    invoke-direct {v5}, Landroid/graphics/drawable/GradientDrawable;-><init>()V
    const/4 v6, 0x1
    invoke-virtual {v5, v6}, Landroid/graphics/drawable/GradientDrawable;->setShape(I)V
    const-string/jumbo v6, "#B4A5F0"
    invoke-static {v6}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I
    move-result v6
    invoke-virtual {v5, v6}, Landroid/graphics/drawable/GradientDrawable;->setColor(I)V
    invoke-virtual {v4, v5}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/high16 v5, 0x40e00000
    invoke-static {p0, v5}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v5
    invoke-virtual {v4, v5, v5, v5, v5}, Landroid/view/View;->setPadding(IIII)V

    new-instance v5, Landroid/widget/RelativeLayout$LayoutParams;
    const/high16 v6, 0x42100000
    invoke-static {p0, v6}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v6
    invoke-direct {v5, v6, v6}, Landroid/widget/RelativeLayout$LayoutParams;-><init>(II)V
    const/16 v6, 0xf
    invoke-virtual {v5, v6}, Landroid/widget/RelativeLayout$LayoutParams;->addRule(I)V
    invoke-virtual {v3, v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    # 标题
    new-instance v4, Landroid/widget/TextView;
    invoke-direct {v4, p0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const v5, 0x7f7a0002
    invoke-virtual {v4, v5}, Landroid/view/View;->setId(I)V

    const-string/jumbo v5, "CUEL 扩展引擎"
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const/high16 v5, 0x41900000
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setTextSize(F)V

    const-string/jumbo v5, "#333333"
    invoke-static {v5}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I
    move-result v5
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setTextColor(I)V

    new-instance v5, Landroid/widget/RelativeLayout$LayoutParams;
    const/4 v6, -0x2
    const/4 v7, -0x2
    invoke-direct {v5, v6, v7}, Landroid/widget/RelativeLayout$LayoutParams;-><init>(II)V
    const/16 v6, 0x11
    const v7, 0x7f7a0001
    invoke-virtual {v5, v6, v7}, Landroid/widget/RelativeLayout$LayoutParams;->addRule(II)V
    const/16 v6, 0x10
    const v7, 0x7f7a0005
    invoke-virtual {v5, v6, v7}, Landroid/widget/RelativeLayout$LayoutParams;->addRule(II)V
    const/high16 v6, 0x41300000
    invoke-static {p0, v6}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v6
    invoke-virtual {v5, v6}, Landroid/view/ViewGroup$MarginLayoutParams;->setMarginStart(I)V
    invoke-virtual {v3, v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    # 本地版本
    new-instance v4, Landroid/widget/TextView;
    invoke-direct {v4, p0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const v5, 0x7f7a0003
    invoke-virtual {v4, v5}, Landroid/view/View;->setId(I)V

    const/high16 v5, 0x41600000
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setTextSize(F)V

    const-string/jumbo v5, "#999999"
    invoke-static {v5}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I
    move-result v5
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setTextColor(I)V

    new-instance v5, Ljava/lang/StringBuilder;
    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V
    const-string/jumbo v6, "本地 "
    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->localInfo(Landroid/content/Context;)Ljava/lang/String;
    move-result-object v6
    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v5
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    new-instance v5, Landroid/widget/RelativeLayout$LayoutParams;
    const/4 v6, -0x2
    const/4 v7, -0x2
    invoke-direct {v5, v6, v7}, Landroid/widget/RelativeLayout$LayoutParams;-><init>(II)V
    const/16 v6, 0x3
    const v7, 0x7f7a0002
    invoke-virtual {v5, v6, v7}, Landroid/widget/RelativeLayout$LayoutParams;->addRule(II)V
    const/16 v6, 0x11
    const v7, 0x7f7a0001
    invoke-virtual {v5, v6, v7}, Landroid/widget/RelativeLayout$LayoutParams;->addRule(II)V
    const/16 v6, 0x10
    const v7, 0x7f7a0005
    invoke-virtual {v5, v6, v7}, Landroid/widget/RelativeLayout$LayoutParams;->addRule(II)V
    const/high16 v6, 0x40a00000
    invoke-static {p0, v6}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v6
    iput v6, v5, Landroid/view/ViewGroup$MarginLayoutParams;->topMargin:I
    const/high16 v6, 0x41300000
    invoke-static {p0, v6}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v6
    invoke-virtual {v5, v6}, Landroid/view/ViewGroup$MarginLayoutParams;->setMarginStart(I)V
    invoke-virtual {v3, v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    # 云端版本
    new-instance v4, Landroid/widget/TextView;
    invoke-direct {v4, p0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const v5, 0x7f7a0004
    invoke-virtual {v4, v5}, Landroid/view/View;->setId(I)V

    const/high16 v5, 0x41600000
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setTextSize(F)V

    const-string/jumbo v5, "#999999"
    invoke-static {v5}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I
    move-result v5
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setTextColor(I)V

    const-string/jumbo v5, "云端 检测中…"
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    new-instance v5, Landroid/widget/RelativeLayout$LayoutParams;
    const/4 v6, -0x2
    const/4 v7, -0x2
    invoke-direct {v5, v6, v7}, Landroid/widget/RelativeLayout$LayoutParams;-><init>(II)V
    const/16 v6, 0x3
    const v7, 0x7f7a0003
    invoke-virtual {v5, v6, v7}, Landroid/widget/RelativeLayout$LayoutParams;->addRule(II)V
    const/16 v6, 0x11
    const v7, 0x7f7a0001
    invoke-virtual {v5, v6, v7}, Landroid/widget/RelativeLayout$LayoutParams;->addRule(II)V
    const/16 v6, 0x10
    const v7, 0x7f7a0005
    invoke-virtual {v5, v6, v7}, Landroid/widget/RelativeLayout$LayoutParams;->addRule(II)V
    const/high16 v6, 0x40000000
    invoke-static {p0, v6}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v6
    iput v6, v5, Landroid/view/ViewGroup$MarginLayoutParams;->topMargin:I
    const/high16 v6, 0x41300000
    invoke-static {p0, v6}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v6
    invoke-virtual {v5, v6}, Landroid/view/ViewGroup$MarginLayoutParams;->setMarginStart(I)V
    invoke-virtual {v3, v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    # 同步按钮
    new-instance v4, Landroid/widget/TextView;
    invoke-direct {v4, p0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const v5, 0x7f7a0005
    invoke-virtual {v4, v5}, Landroid/view/View;->setId(I)V

    const-string/jumbo v5, "同步"
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const/high16 v5, 0x41500000
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setTextSize(F)V

    const/4 v5, -0x1
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setTextColor(I)V

    const/16 v5, 0x11
    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setGravity(I)V

    const/high16 v5, 0x41800000
    invoke-static {p0, v5}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v5
    const/high16 v6, 0x40e00000
    invoke-static {p0, v6}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v6
    invoke-virtual {v4, v5, v6, v5, v6}, Landroid/view/View;->setPadding(IIII)V

    new-instance v5, Landroid/graphics/drawable/GradientDrawable;
    invoke-direct {v5}, Landroid/graphics/drawable/GradientDrawable;-><init>()V
    const/high16 v6, 0x41800000
    invoke-static {p0, v6}, Lcom/codemao/nemo/activity/BnCuelSettings;->dp(Landroid/content/Context;F)I
    move-result v6
    int-to-float v6, v6
    invoke-virtual {v5, v6}, Landroid/graphics/drawable/GradientDrawable;->setCornerRadius(F)V
    const-string/jumbo v6, "#6F60DD"
    invoke-static {v6}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I
    move-result v6
    invoke-virtual {v5, v6}, Landroid/graphics/drawable/GradientDrawable;->setColor(I)V
    invoke-virtual {v4, v5}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    const/4 v5, 0x1
    invoke-virtual {v4, v5}, Landroid/view/View;->setClickable(Z)V

    new-instance v6, Lcom/codemao/nemo/activity/BnCuelSettings;
    invoke-direct {v6}, Lcom/codemao/nemo/activity/BnCuelSettings;-><init>()V
    invoke-virtual {v4, v6}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    new-instance v5, Landroid/widget/RelativeLayout$LayoutParams;
    const/4 v6, -0x2
    const/4 v7, -0x2
    invoke-direct {v5, v6, v7}, Landroid/widget/RelativeLayout$LayoutParams;-><init>(II)V
    const/16 v6, 0x15
    invoke-virtual {v5, v6}, Landroid/widget/RelativeLayout$LayoutParams;->addRule(I)V
    const/16 v6, 0xf
    invoke-virtual {v5, v6}, Landroid/widget/RelativeLayout$LayoutParams;->addRule(I)V
    invoke-virtual {v3, v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    # 插到「应用版本」卡片后面
    invoke-virtual {v2, v0}, Landroid/view/ViewGroup;->indexOfChild(Landroid/view/View;)I
    move-result v4
    const/4 v5, 0x1
    add-int/2addr v4, v5
    invoke-virtual {v2, v3, v4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;I)V

    # 后台检查云端版本
    new-instance v4, Lcom/codemao/nemo/activity/BnCuelSettings$Work;
    const/4 v5, 0x0
    invoke-direct {v4, p0, v5}, Lcom/codemao/nemo/activity/BnCuelSettings$Work;-><init>(Landroid/app/Activity;Z)V
    new-instance v5, Ljava/lang/Thread;
    invoke-direct {v5, v4}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V
    invoke-virtual {v5}, Ljava/lang/Thread;->start()V
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :catch
    return-void

    :bail
    return-void

    :catch
    move-exception v0
    return-void
.end method

.method public onClick(Landroid/view/View;)V
    .locals 2

    :try_start
    invoke-virtual {p1}, Landroid/view/View;->getContext()Landroid/content/Context;
    move-result-object v0
    check-cast v0, Landroid/app/Activity;
    invoke-static {v0}, Lcom/codemao/nemo/activity/BnCuelSettings;->startSync(Landroid/app/Activity;)V
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :catch
    return-void

    :catch
    move-exception v0
    return-void
.end method

.method static startSync(Landroid/app/Activity;)V
    .locals 5

    const v0, 0x7f7a0005
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;
    move-result-object v1
    check-cast v1, Landroid/widget/TextView;
    if-eqz v1, :end
    invoke-virtual {v1}, Landroid/view/View;->isEnabled()Z
    move-result v2
    if-eqz v2, :end

    const/4 v2, 0x0
    invoke-virtual {v1, v2}, Landroid/view/View;->setEnabled(Z)V
    const/high16 v2, 0x3f000000
    invoke-virtual {v1, v2}, Landroid/view/View;->setAlpha(F)V

    const v0, 0x7f7a0004
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;
    move-result-object v2
    check-cast v2, Landroid/widget/TextView;
    if-eqz v2, :no_sub
    const-string/jumbo v3, "云端 同步中…"
    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    :no_sub
    new-instance v2, Lcom/codemao/nemo/activity/BnCuelSettings$Work;
    const/4 v3, 0x1
    invoke-direct {v2, p0, v3}, Lcom/codemao/nemo/activity/BnCuelSettings$Work;-><init>(Landroid/app/Activity;Z)V
    new-instance v3, Ljava/lang/Thread;
    invoke-direct {v3, v2}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V
    invoke-virtual {v3}, Ljava/lang/Thread;->start()V

    :end
    return-void
.end method

.method static cloudInfo(Landroid/content/Context;)Ljava/lang/String;
    .locals 2

    :try_start
    invoke-static {p0}, Lcom/codemao/nemo/activity/BnCuelSettings;->cloudInfoInner(Landroid/content/Context;)Ljava/lang/String;
    move-result-object v0
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :catch
    return-object v0

    :catch
    move-exception v0
    const-string/jumbo v0, "云端 检测失败"
    return-object v0
.end method

.method static cloudInfoInner(Landroid/content/Context;)Ljava/lang/String;
    .locals 5

    const-string/jumbo v0, "https://cue-p.pages.dev/cuel.version.json"
    invoke-static {v0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->fetchText(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v0
    if-nez v0, :have
    const-string/jumbo v0, "云端 检测失败"
    return-object v0

    :have
    invoke-static {v0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->idOf(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v1
    invoke-static {v0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->shaOf(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v2

    if-eqz v1, :bad
    invoke-virtual {v1}, Ljava/lang/String;->length()I
    move-result v3
    if-lez v3, :bad
    if-eqz v2, :bad
    invoke-virtual {v2}, Ljava/lang/String;->length()I
    move-result v3
    if-lez v3, :bad

    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->localSha(Landroid/content/Context;)Ljava/lang/String;
    move-result-object v3
    invoke-virtual {v2, v3}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z
    move-result v3

    new-instance v4, Ljava/lang/StringBuilder;
    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V
    const-string/jumbo v0, "云端 "
    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v4, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    if-eqz v3, :not_latest
    const-string/jumbo v0, " · 已是最新"
    goto :append_tail

    :not_latest
    const-string/jumbo v0, " · 有新版本"

    :append_tail
    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v0
    return-object v0

    :bad
    const-string/jumbo v0, "云端 数据异常"
    return-object v0
.end method

.method static applyUi(Landroid/app/Activity;Ljava/lang/String;Ljava/lang/String;I)V
    .locals 5

    const v0, 0x7f7a0003
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;
    move-result-object v0
    check-cast v0, Landroid/widget/TextView;

    const v1, 0x7f7a0004
    invoke-virtual {p0, v1}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;
    move-result-object v1
    check-cast v1, Landroid/widget/TextView;

    const v2, 0x7f7a0005
    invoke-virtual {p0, v2}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;
    move-result-object v2
    check-cast v2, Landroid/widget/TextView;

    if-eqz v0, :sub1_done
    if-eqz p1, :sub1_done
    invoke-virtual {v0, p1}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    :sub1_done
    if-eqz v1, :sub2_done
    if-eqz p2, :sub2_done
    invoke-virtual {v1, p2}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    :sub2_done
    if-eqz p3, :btn_done
    if-eqz v2, :btn_done
    const/4 v3, 0x1
    invoke-virtual {v2, v3}, Landroid/view/View;->setEnabled(Z)V
    const/high16 v3, 0x3f800000
    invoke-virtual {v2, v3}, Landroid/view/View;->setAlpha(F)V
    const-string/jumbo v3, "同步"
    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    :btn_done
    return-void
.end method
