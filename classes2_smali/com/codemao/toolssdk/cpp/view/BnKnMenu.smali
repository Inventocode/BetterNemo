.class public final Lcom/codemao/toolssdk/cpp/view/BnKnMenu;
.super Ljava/lang/Object;
.source "BnKnMenu.java"

# KN 编辑器原生「退出」菜单（PickCatQuitPop）里追加「导入扩展 / 扩展商城 / 作品配置」按钮。
# 按钮完全沿用菜单里既有按钮的样式（背景、内边距、图标尺寸、文字字号/颜色），
# 点击后通过 BnCloudInject.evalInEditor 回调页面里的 CUELoader：
#   window.CUEL_NATIVE_ACTION("import" | "shop" | "workconfig")
#
# 设备宽度放不下整行时，把新增的三个按钮移到横条下方另起一行（原按钮保持不动），
# 避免在窄屏手机上挤压/重叠。

# direct methods
.method public static attach(Lcom/codemao/toolssdk/view/dialog/TopPopupView;)V
    .locals 8

    if-eqz p0, :attach_ret

    sget v0, Lcom/codemao/toolssdk/R$id;->backpack_container:I

    invoke-virtual {p0, v0}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v0

    if-eqz v0, :attach_ret

    invoke-virtual {v0}, Landroid/view/View;->getParent()Landroid/view/ViewParent;

    move-result-object v1

    instance-of v2, v1, Landroid/view/ViewGroup;

    if-eqz v2, :attach_ret

    check-cast v1, Landroid/view/ViewGroup;

    invoke-static {}, Landroid/view/View;->generateViewId()I

    move-result v2

    invoke-static {}, Landroid/view/View;->generateViewId()I

    move-result v3

    invoke-static {}, Landroid/view/View;->generateViewId()I

    move-result v4

    # 作品配置：放在扩展商城右侧（rightToLeft=backpack_container）
    const/4 v6, 0x4

    new-array v5, v6, [I

    const/4 v7, 0x0

    const v6, 0x7f080755

    aput v6, v5, v7

    const/4 v7, 0x1

    const/4 v6, 0x3

    aput v6, v5, v7

    const/4 v7, 0x2

    aput v4, v5, v7

    const/4 v7, 0x3

    sget v6, Lcom/codemao/toolssdk/R$id;->backpack_container:I

    aput v6, v5, v7

    const-string v7, "\u4f5c\u54c1\u914d\u7f6e"

    invoke-static {p0, v1, v0, v7, v5}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->addButton(Lcom/codemao/toolssdk/view/dialog/TopPopupView;Landroid/view/ViewGroup;Landroid/view/View;Ljava/lang/String;[I)V

    # 扩展商城：放在作品配置左侧（rightToLeft=config）
    const/4 v6, 0x4

    new-array v5, v6, [I

    const/4 v7, 0x0

    const v6, 0x7f080758

    aput v6, v5, v7

    const/4 v7, 0x1

    const/4 v6, 0x2

    aput v6, v5, v7

    const/4 v7, 0x2

    aput v3, v5, v7

    const/4 v7, 0x3

    aput v4, v5, v7

    const-string v7, "\u6269\u5c55\u5546\u57ce"

    invoke-static {p0, v1, v0, v7, v5}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->addButton(Lcom/codemao/toolssdk/view/dialog/TopPopupView;Landroid/view/ViewGroup;Landroid/view/View;Ljava/lang/String;[I)V

    # 导入扩展：放在扩展商城左侧（rightToLeft=shop）
    const/4 v6, 0x4

    new-array v5, v6, [I

    const/4 v7, 0x0

    const v6, 0x7f080701

    aput v6, v5, v7

    const/4 v7, 0x1

    const/4 v6, 0x1

    aput v6, v5, v7

    const/4 v7, 0x2

    aput v2, v5, v7

    const/4 v7, 0x3

    aput v3, v5, v7

    const-string v7, "\u5bfc\u5165\u6269\u5c55"

    invoke-static {p0, v1, v0, v7, v5}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->addButton(Lcom/codemao/toolssdk/view/dialog/TopPopupView;Landroid/view/ViewGroup;Landroid/view/View;Ljava/lang/String;[I)V

    # 单行放不下时把新增按钮换到下方新行（多行自动折行）
    const/4 v6, 0x3

    new-array v5, v6, [I

    const/4 v6, 0x0

    aput v2, v5, v6

    const/4 v6, 0x1

    aput v3, v5, v6

    const/4 v6, 0x2

    aput v4, v5, v6

    invoke-static {v1, v5}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->wrapIfNeeded(Landroid/view/ViewGroup;[I)V

    :attach_ret
    return-void
.end method

# cfg: [0]=iconRes [1]=kind(1导入 2商城 3配置) [2]=viewId [3]=rightToLeftId
.method private static addButton(Lcom/codemao/toolssdk/view/dialog/TopPopupView;Landroid/view/ViewGroup;Landroid/view/View;Ljava/lang/String;[I)V
    .locals 9

    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v0

    check-cast p2, Landroid/widget/LinearLayout;

    const/4 v1, 0x0

    invoke-virtual {p2, v1}, Landroid/view/ViewGroup;->getChildAt(I)Landroid/view/View;

    move-result-object v1

    check-cast v1, Landroid/widget/ImageView;

    const/4 v2, 0x1

    invoke-virtual {p2, v2}, Landroid/view/ViewGroup;->getChildAt(I)Landroid/view/View;

    move-result-object v2

    check-cast v2, Landroid/widget/TextView;

    new-instance v3, Landroid/widget/LinearLayout;

    invoke-direct {v3, v0}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    const/4 v4, 0x0

    invoke-virtual {v3, v4}, Landroid/widget/LinearLayout;->setOrientation(I)V

    invoke-virtual {p2}, Landroid/widget/LinearLayout;->getGravity()I

    move-result v4

    invoke-virtual {v3, v4}, Landroid/widget/LinearLayout;->setGravity(I)V

    const v4, 0x7f080796

    invoke-virtual {v3, v4}, Landroid/view/View;->setBackgroundResource(I)V

    invoke-virtual {p2}, Landroid/view/View;->getPaddingLeft()I

    move-result v4

    invoke-virtual {p2}, Landroid/view/View;->getPaddingTop()I

    move-result v5

    invoke-virtual {p2}, Landroid/view/View;->getPaddingRight()I

    move-result v6

    invoke-virtual {p2}, Landroid/view/View;->getPaddingBottom()I

    move-result v7

    invoke-virtual {v3, v4, v5, v6, v7}, Landroid/view/View;->setPadding(IIII)V

    const/4 v4, 0x1

    invoke-virtual {v3, v4}, Landroid/view/View;->setClickable(Z)V

    const/4 v4, 0x2

    aget v4, p4, v4

    invoke-virtual {v3, v4}, Landroid/view/View;->setId(I)V

    # ImageView
    new-instance v4, Landroid/widget/ImageView;

    invoke-direct {v4, v0}, Landroid/widget/ImageView;-><init>(Landroid/content/Context;)V

    const/4 v5, 0x0

    aget v5, p4, v5

    invoke-virtual {v4, v5}, Landroid/widget/ImageView;->setImageResource(I)V

    invoke-virtual {v1}, Landroid/widget/ImageView;->getScaleType()Landroid/widget/ImageView$ScaleType;

    move-result-object v5

    invoke-virtual {v4, v5}, Landroid/widget/ImageView;->setScaleType(Landroid/widget/ImageView$ScaleType;)V

    invoke-virtual {v1}, Landroid/view/View;->getLayoutParams()Landroid/view/ViewGroup$LayoutParams;

    move-result-object v5

    iget v6, v5, Landroid/view/ViewGroup$LayoutParams;->width:I

    iget v7, v5, Landroid/view/ViewGroup$LayoutParams;->height:I

    new-instance v8, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v8, v6, v7}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v3, v4, v8}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    # TextView
    new-instance v4, Landroid/widget/TextView;

    invoke-direct {v4, v0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    invoke-virtual {v4, p3}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const/4 v5, 0x0

    invoke-virtual {v2}, Landroid/widget/TextView;->getTextSize()F

    move-result v6

    invoke-virtual {v4, v5, v6}, Landroid/widget/TextView;->setTextSize(IF)V

    invoke-virtual {v2}, Landroid/widget/TextView;->getCurrentTextColor()I

    move-result v5

    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setTextColor(I)V

    new-instance v5, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v6, -0x2

    invoke-direct {v5, v6, v6}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v2}, Landroid/view/View;->getLayoutParams()Landroid/view/ViewGroup$LayoutParams;

    move-result-object v6

    instance-of v7, v6, Landroid/view/ViewGroup$MarginLayoutParams;

    if-eqz v7, :ab_no_margin

    check-cast v6, Landroid/view/ViewGroup$MarginLayoutParams;

    iget v7, v6, Landroid/view/ViewGroup$MarginLayoutParams;->leftMargin:I

    iput v7, v5, Landroid/view/ViewGroup$MarginLayoutParams;->leftMargin:I

    iget v7, v6, Landroid/view/ViewGroup$MarginLayoutParams;->rightMargin:I

    iput v7, v5, Landroid/view/ViewGroup$MarginLayoutParams;->rightMargin:I

    iget v7, v6, Landroid/view/ViewGroup$MarginLayoutParams;->topMargin:I

    iput v7, v5, Landroid/view/ViewGroup$MarginLayoutParams;->topMargin:I

    iget v7, v6, Landroid/view/ViewGroup$MarginLayoutParams;->bottomMargin:I

    iput v7, v5, Landroid/view/ViewGroup$MarginLayoutParams;->bottomMargin:I

    :ab_no_margin
    invoke-virtual {v3, v4, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    # ConstraintLayout 参数：和原按钮同高、同右边距，贴在同一行
    invoke-virtual {p2}, Landroid/view/View;->getLayoutParams()Landroid/view/ViewGroup$LayoutParams;

    move-result-object v4

    check-cast v4, Landroid/view/ViewGroup$MarginLayoutParams;

    iget v5, v4, Landroid/view/ViewGroup$LayoutParams;->height:I

    new-instance v6, Landroidx/constraintlayout/widget/ConstraintLayout$LayoutParams;

    const/4 v7, -0x2

    invoke-direct {v6, v7, v5}, Landroidx/constraintlayout/widget/ConstraintLayout$LayoutParams;-><init>(II)V

    iget v5, v4, Landroid/view/ViewGroup$MarginLayoutParams;->rightMargin:I

    iput v5, v6, Landroid/view/ViewGroup$MarginLayoutParams;->rightMargin:I

    const/4 v5, 0x0

    iput v5, v6, Landroidx/constraintlayout/widget/ConstraintLayout$LayoutParams;->topToTop:I

    iput v5, v6, Landroidx/constraintlayout/widget/ConstraintLayout$LayoutParams;->bottomToBottom:I

    const/4 v7, 0x3

    aget v7, p4, v7

    iput v7, v6, Landroidx/constraintlayout/widget/ConstraintLayout$LayoutParams;->rightToLeft:I

    invoke-virtual {p1, v3, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    new-instance v4, Lcom/codemao/toolssdk/cpp/view/BnKnMenu$ActionListener;

    const/4 v5, 0x1

    aget v5, p4, v5

    invoke-direct {v4, p0, v5}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu$ActionListener;-><init>(Lcom/codemao/toolssdk/view/dialog/TopPopupView;I)V

    invoke-virtual {v3, v4}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    return-void
.end method

# 单行宽度不足时，把注入的三个按钮移到菜单栏下方另起一行（再窄则继续折成多行）
.method private static wrapIfNeeded(Landroid/view/ViewGroup;[I)V
    .locals 14

    if-eqz p0, :wn_ret

    if-eqz p1, :wn_ret

    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v0

    if-eqz v0, :wn_ret

    invoke-virtual {v0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v1

    if-eqz v1, :wn_ret

    invoke-virtual {v1}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object v2

    if-eqz v2, :wn_ret

    iget v3, v2, Landroid/util/DisplayMetrics;->widthPixels:I

    iget v4, v2, Landroid/util/DisplayMetrics;->density:F

    # 统计菜单栏所有可见子项的总宽度（含左右 margin）
    const/4 v5, 0x0

    const/4 v6, 0x0

    invoke-virtual {p0}, Landroid/view/ViewGroup;->getChildCount()I

    move-result v7

    :wn_loop
    if-ge v6, v7, :wn_measured

    invoke-virtual {p0, v6}, Landroid/view/ViewGroup;->getChildAt(I)Landroid/view/View;

    move-result-object v8

    if-eqz v8, :wn_next

    invoke-virtual {v8}, Landroid/view/View;->getVisibility()I

    move-result v9

    const/16 v10, 0x8

    if-ne v9, v10, :wn_next

    const/4 v9, 0x0

    invoke-static {v9, v9}, Landroid/view/View$MeasureSpec;->makeMeasureSpec(II)I

    move-result v10

    invoke-virtual {v8, v10, v10}, Landroid/view/View;->measure(II)V

    invoke-virtual {v8}, Landroid/view/View;->getMeasuredWidth()I

    move-result v10

    add-int/2addr v5, v10

    invoke-virtual {v8}, Landroid/view/View;->getLayoutParams()Landroid/view/ViewGroup$LayoutParams;

    move-result-object v9

    instance-of v10, v9, Landroid/view/ViewGroup$MarginLayoutParams;

    if-eqz v10, :wn_next

    check-cast v9, Landroid/view/ViewGroup$MarginLayoutParams;

    iget v10, v9, Landroid/view/ViewGroup$MarginLayoutParams;->leftMargin:I

    iget v11, v9, Landroid/view/ViewGroup$MarginLayoutParams;->rightMargin:I

    add-int/2addr v10, v11

    add-int/2addr v5, v10

    :wn_next
    add-int/lit8 v6, v6, 0x1

    goto :wn_loop

    :wn_measured
    if-gt v5, v3, :wn_ret

    # ids: [0]=import [1]=shop [2]=config
    const/4 v13, 0x0

    aget v1, p1, v13

    invoke-virtual {p0, v1}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v5

    const/4 v13, 0x1

    aget v1, p1, v13

    invoke-virtual {p0, v1}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v6

    const/4 v13, 0x2

    aget v1, p1, v13

    invoke-virtual {p0, v1}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v7

    if-nez v5, :wn_chk1

    goto :wn_has_any

    :wn_chk1
    if-nez v6, :wn_chk2

    goto :wn_has_any

    :wn_chk2
    if-eqz v7, :wn_ret

    :wn_has_any
    invoke-virtual {p0}, Landroid/view/View;->getParent()Landroid/view/ViewParent;

    move-result-object v8

    instance-of v1, v8, Landroid/view/ViewGroup;

    if-eqz v1, :wn_ret

    check-cast v8, Landroid/view/ViewGroup;

    # 给菜单栏一个 id，下方新行才能用 topToBottom 约束在它下面
    invoke-virtual {p0}, Landroid/view/View;->getId()I

    move-result v9

    const/4 v10, -0x1

    if-eq v9, v10, :wn_has_id

    invoke-static {}, Landroid/view/View;->generateViewId()I

    move-result v9

    invoke-virtual {p0, v9}, Landroid/view/View;->setId(I)V

    :wn_has_id
    # 12dp 行左右内边距
    const/high16 v13, 0x41400000

    mul-float v1, v4, v13

    const/high16 v13, 0x3f000000

    add-float v1, v1, v13

    float-to-int v1, v1

    # 可用宽度 = 屏宽 - 2 * padH
    add-int v13, v1, v1

    sub-int v3, v3, v13

    # 三个按钮总宽
    invoke-static {v5}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->measureWidth(Landroid/view/View;)I

    move-result v12

    invoke-static {v6}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->measureWidth(Landroid/view/View;)I

    move-result v13

    add-int/2addr v12, v13

    invoke-static {v7}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->measureWidth(Landroid/view/View;)I

    move-result v13

    add-int/2addr v12, v13

    new-instance v10, Landroid/widget/LinearLayout;

    invoke-direct {v10, v0}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    const/4 v13, 0x1

    invoke-virtual {v10, v13}, Landroid/widget/LinearLayout;->setOrientation(I)V

    invoke-virtual {v10, v13}, Landroid/view/View;->setClickable(Z)V

    # 复用菜单栏背景色
    invoke-virtual {p0}, Landroid/view/View;->getBackground()Landroid/graphics/drawable/Drawable;

    move-result-object v13

    if-eqz v13, :wn_bg_skip

    instance-of v2, v13, Landroid/graphics/drawable/ColorDrawable;

    if-eqz v2, :wn_bg_skip

    check-cast v13, Landroid/graphics/drawable/ColorDrawable;

    invoke-virtual {v13}, Landroid/graphics/drawable/ColorDrawable;->getColor()I

    move-result v2

    new-instance v11, Landroid/graphics/drawable/ColorDrawable;

    invoke-direct {v11, v2}, Landroid/graphics/drawable/ColorDrawable;-><init>(I)V

    invoke-virtual {v10, v11}, Landroid/view/View;->setBackground(Landroid/graphics/drawable/Drawable;)V

    goto :wn_bg_skip

    :wn_bg_skip
    # 三个按钮能放一行就一行，否则拆成两行（导入+商城 / 作品配置）
    if-gt v12, v3, :wn_multi

    invoke-static {v0, v1}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->newRow(Landroid/content/Context;I)Landroid/widget/LinearLayout;

    move-result-object v11

    new-instance v13, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v2, -0x1

    const/4 v12, -0x2

    invoke-direct {v13, v2, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v10, v11, v13}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    invoke-static {p0, v11, v5}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->addToRow(Landroid/view/ViewGroup;Landroid/widget/LinearLayout;Landroid/view/View;)V

    invoke-static {p0, v11, v6}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->addToRow(Landroid/view/ViewGroup;Landroid/widget/LinearLayout;Landroid/view/View;)V

    invoke-static {p0, v11, v7}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->addToRow(Landroid/view/ViewGroup;Landroid/widget/LinearLayout;Landroid/view/View;)V

    goto :wn_attach

    :wn_multi
    invoke-static {v0, v1}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->newRow(Landroid/content/Context;I)Landroid/widget/LinearLayout;

    move-result-object v11

    new-instance v13, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v2, -0x1

    const/4 v12, -0x2

    invoke-direct {v13, v2, v12}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v10, v11, v13}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    invoke-static {p0, v11, v5}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->addToRow(Landroid/view/ViewGroup;Landroid/widget/LinearLayout;Landroid/view/View;)V

    invoke-static {p0, v11, v6}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->addToRow(Landroid/view/ViewGroup;Landroid/widget/LinearLayout;Landroid/view/View;)V

    invoke-static {v0, v1}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->newRow(Landroid/content/Context;I)Landroid/widget/LinearLayout;

    move-result-object v12

    new-instance v13, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v2, -0x1

    const/4 v11, -0x2

    invoke-direct {v13, v2, v11}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v10, v12, v13}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    invoke-static {p0, v12, v7}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->addToRow(Landroid/view/ViewGroup;Landroid/widget/LinearLayout;Landroid/view/View;)V

    :wn_attach
    new-instance v13, Landroidx/constraintlayout/widget/ConstraintLayout$LayoutParams;

    const/4 v2, -0x1

    const/4 v12, -0x2

    invoke-direct {v13, v2, v12}, Landroidx/constraintlayout/widget/ConstraintLayout$LayoutParams;-><init>(II)V

    iput v9, v13, Landroidx/constraintlayout/widget/ConstraintLayout$LayoutParams;->topToBottom:I

    const/4 v2, 0x0

    iput v2, v13, Landroidx/constraintlayout/widget/ConstraintLayout$LayoutParams;->leftToLeft:I

    iput v2, v13, Landroidx/constraintlayout/widget/ConstraintLayout$LayoutParams;->rightToRight:I

    invoke-virtual {v8, v10, v13}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    :wn_ret
    return-void
.end method

.method private static newRow(Landroid/content/Context;I)Landroid/widget/LinearLayout;
    .locals 3

    new-instance v0, Landroid/widget/LinearLayout;

    invoke-direct {v0, p0}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/widget/LinearLayout;->setOrientation(I)V

    const/16 v1, 0x10

    invoke-virtual {v0, v1}, Landroid/widget/LinearLayout;->setGravity(I)V

    const/4 v1, 0x0

    invoke-virtual {v0, p1, v1, p1, v1}, Landroid/view/View;->setPadding(IIII)V

    return-object v0
.end method

.method private static measureWidth(Landroid/view/View;)I
    .locals 4

    const/4 v2, 0x0

    if-eqz p0, :mw_ret

    const/4 v0, 0x0

    invoke-static {v0, v0}, Landroid/view/View$MeasureSpec;->makeMeasureSpec(II)I

    move-result v1

    invoke-virtual {p0, v1, v1}, Landroid/view/View;->measure(II)V

    invoke-virtual {p0}, Landroid/view/View;->getMeasuredWidth()I

    move-result v2

    invoke-virtual {p0}, Landroid/view/View;->getLayoutParams()Landroid/view/ViewGroup$LayoutParams;

    move-result-object v0

    instance-of v1, v0, Landroid/view/ViewGroup$MarginLayoutParams;

    if-eqz v1, :mw_ret

    check-cast v0, Landroid/view/ViewGroup$MarginLayoutParams;

    iget v1, v0, Landroid/view/ViewGroup$MarginLayoutParams;->leftMargin:I

    iget v3, v0, Landroid/view/ViewGroup$MarginLayoutParams;->rightMargin:I

    add-int/2addr v1, v3

    add-int/2addr v2, v1

    :mw_ret
    return v2
.end method

# 把按钮从 ConstraintLayout 菜单栏挪到横向 LinearLayout 行里
.method private static addToRow(Landroid/view/ViewGroup;Landroid/widget/LinearLayout;Landroid/view/View;)V
    .locals 8

    if-eqz p2, :atr_ret

    invoke-virtual {p2}, Landroid/view/View;->getLayoutParams()Landroid/view/ViewGroup$LayoutParams;

    move-result-object v0

    const/4 v1, -0x2

    if-eqz v0, :atr_no_lp

    iget v1, v0, Landroid/view/ViewGroup$LayoutParams;->height:I

    if-lez v1, :atr_no_lp

    const/4 v1, -0x2

    :atr_no_lp
    const/4 v2, 0x0

    const/4 v3, 0x0

    const/4 v4, 0x0

    const/4 v5, 0x0

    if-eqz v0, :atr_margins_done

    instance-of v6, v0, Landroid/view/ViewGroup$MarginLayoutParams;

    if-eqz v6, :atr_margins_done

    check-cast v0, Landroid/view/ViewGroup$MarginLayoutParams;

    iget v2, v0, Landroid/view/ViewGroup$MarginLayoutParams;->leftMargin:I

    iget v3, v0, Landroid/view/ViewGroup$MarginLayoutParams;->topMargin:I

    iget v4, v0, Landroid/view/ViewGroup$MarginLayoutParams;->rightMargin:I

    iget v5, v0, Landroid/view/ViewGroup$MarginLayoutParams;->bottomMargin:I

    :atr_margins_done
    invoke-virtual {p0, p2}, Landroid/view/ViewGroup;->removeView(Landroid/view/View;)V

    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v6, -0x2

    invoke-direct {v0, v6, v1}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v0, v2, v3, v4, v5}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    invoke-virtual {p1, p2, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    :atr_ret
    return-void
.end method
