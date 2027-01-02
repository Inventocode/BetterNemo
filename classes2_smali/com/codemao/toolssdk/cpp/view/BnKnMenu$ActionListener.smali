.class public final Lcom/codemao/toolssdk/cpp/view/BnKnMenu$ActionListener;
.super Ljava/lang/Object;
.source "BnKnMenu.java"

.implements Landroid/view/View$OnClickListener;

.field private final kind:I

.field private final popup:Lcom/codemao/toolssdk/view/dialog/TopPopupView;

# direct methods
.method public constructor <init>(Lcom/codemao/toolssdk/view/dialog/TopPopupView;I)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/codemao/toolssdk/cpp/view/BnKnMenu$ActionListener;->popup:Lcom/codemao/toolssdk/view/dialog/TopPopupView;

    iput p2, p0, Lcom/codemao/toolssdk/cpp/view/BnKnMenu$ActionListener;->kind:I

    return-void
.end method

# virtual methods
.method public onClick(Landroid/view/View;)V
    .locals 3

    iget-object v0, p0, Lcom/codemao/toolssdk/cpp/view/BnKnMenu$ActionListener;->popup:Lcom/codemao/toolssdk/view/dialog/TopPopupView;

    if-eqz v0, :al_no_dismiss

    invoke-virtual {v0}, Lcom/codemao/toolssdk/view/dialog/TopPopupView;->dismiss()V

    :al_no_dismiss
    iget v0, p0, Lcom/codemao/toolssdk/cpp/view/BnKnMenu$ActionListener;->kind:I

    const/4 v1, 0x1

    if-ne v0, v1, :al_not_import

    const-string v2, "window.CUEL_NATIVE_ACTION&&window.CUEL_NATIVE_ACTION('import')"

    goto :al_eval

    :al_not_import
    const/4 v1, 0x2

    if-ne v0, v1, :al_config

    const-string v2, "window.CUEL_NATIVE_ACTION&&window.CUEL_NATIVE_ACTION('shop')"

    goto :al_eval

    :al_config
    const-string v2, "window.CUEL_NATIVE_ACTION&&window.CUEL_NATIVE_ACTION('workconfig')"

    :al_eval
    invoke-static {v2}, Lcom/codemao/toolssdk/cpp/view/BnCloudInject;->evalInEditor(Ljava/lang/String;)V

    return-void
.end method
