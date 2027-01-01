.class public final Lcom/codemao/toolssdk/cpp/view/BnKnMenu;
.super Ljava/lang/Object;
.source "BnKnMenu.java"

# KN 编辑器原生「退出」菜单（PickCatQuitPop）里追加「导入扩展 / 扩展商城」两个按钮。
# 按钮完全沿用菜单里既有按钮的样式（背景、内边距、图标尺寸、文字字号/颜色），
# 点击后通过 BnCloudInject.evalInEditor 回调页面里的 CUELoader：
#   window.CUEL_NATIVE_ACTION("import" | "shop")

# direct methods
.method public static attach(Lcom/codemao/toolssdk/view/dialog/TopPopupView;)V
    .locals 7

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

    # 导入扩展：放在扩展商城左侧（rightToLeft=idShop）
    const/4 v6, 0x4

    new-array v4, v6, [I

    const/4 v5, 0x0

    const v6, 0x7f080701

    aput v6, v4, v5

    const/4 v5, 0x1

    const/4 v6, 0x1

    aput v6, v4, v5

    const/4 v5, 0x2

    aput v2, v4, v5

    const/4 v5, 0x3

    aput v3, v4, v5

    const-string v5, "\u5bfc\u5165\u6269\u5c55"

    invoke-static {p0, v1, v0, v5, v4}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->addButton(Lcom/codemao/toolssdk/view/dialog/TopPopupView;Landroid/view/ViewGroup;Landroid/view/View;Ljava/lang/String;[I)V

    # 扩展商城：放在原「背包」按钮左侧（rightToLeft=backpack_container）
    const/4 v6, 0x4

    new-array v4, v6, [I

    const/4 v5, 0x0

    const v6, 0x7f080758

    aput v6, v4, v5

    const/4 v5, 0x1

    const/4 v6, 0x2

    aput v6, v4, v5

    const/4 v5, 0x2

    aput v3, v4, v5

    const/4 v5, 0x3

    sget v6, Lcom/codemao/toolssdk/R$id;->backpack_container:I

    aput v6, v4, v5

    const-string v5, "\u6269\u5c55\u5546\u57ce"

    invoke-static {p0, v1, v0, v5, v4}, Lcom/codemao/toolssdk/cpp/view/BnKnMenu;->addButton(Lcom/codemao/toolssdk/view/dialog/TopPopupView;Landroid/view/ViewGroup;Landroid/view/View;Ljava/lang/String;[I)V

    :attach_ret
    return-void
.end method

# cfg: [0]=iconRes [1]=kind(1导入 2商城) [2]=viewId [3]=rightToLeftId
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
