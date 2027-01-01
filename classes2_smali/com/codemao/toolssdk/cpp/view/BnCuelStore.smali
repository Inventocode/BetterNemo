.class public final Lcom/codemao/toolssdk/cpp/view/BnCuelStore;
.super Ljava/lang/Object;
.source "BnCuelStore.java"

# CUEL 本地存储。
# 位置：<外部 files 目录>/bn_cuel/（一般即 /sdcard/Android/data/com.codemao.nemo/files/bn_cuel/）
#   cuel.min.js          —— KN 编辑器注入时直接读取的文件
#   cuel.version.json    —— 与云端一致的版本清单（sha256 / bytes / sourceCommit / syncedAt）
#
# 首次使用时若本地没有文件，会用 BnCuelJs.js()（APK 内置快照）播种，
# 之后进入 KN 编辑器始终从本地文件加载；设置页的同步按钮调用 sync() 从
# https://cue-p.pages.dev 拉取新版本，校验 sha256 与大小后覆盖本地文件。

# 文件系统根目录；优先外部 files 目录（adb 可查看），取不到时退回内部 files 目录
.method public static dir(Landroid/content/Context;)Ljava/io/File;
    .locals 3

    const/4 v2, 0x0
    invoke-virtual {p0, v2}, Landroid/content/Context;->getExternalFilesDir(Ljava/lang/String;)Ljava/io/File;
    move-result-object v0
    if-nez v0, :base_ok
    invoke-virtual {p0}, Landroid/content/Context;->getFilesDir()Ljava/io/File;
    move-result-object v0
    :base_ok
    new-instance v1, Ljava/io/File;
    const-string/jumbo v2, "bn_cuel"
    invoke-direct {v1, v0, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V
    invoke-virtual {v1}, Ljava/io/File;->exists()Z
    move-result v2
    if-nez v2, :exists_ok
    invoke-virtual {v1}, Ljava/io/File;->mkdirs()Z
    :exists_ok
    return-object v1
.end method

.method public static jsFile(Landroid/content/Context;)Ljava/io/File;
    .locals 3

    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->dir(Landroid/content/Context;)Ljava/io/File;
    move-result-object v0
    new-instance v1, Ljava/io/File;
    const-string/jumbo v2, "cuel.min.js"
    invoke-direct {v1, v0, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V
    return-object v1
.end method

.method public static manifestFile(Landroid/content/Context;)Ljava/io/File;
    .locals 3

    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->dir(Landroid/content/Context;)Ljava/io/File;
    move-result-object v0
    new-instance v1, Ljava/io/File;
    const-string/jumbo v2, "cuel.version.json"
    invoke-direct {v1, v0, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V
    return-object v1
.end method

# APK 内置的构建快照（离线兜底 / 首次播种）
.method public static embedded()[B
    .locals 2

    invoke-static {}, Lcom/codemao/toolssdk/cpp/view/BnCuelJs;->js()Ljava/lang/String;
    move-result-object v0
    const-string/jumbo v1, "UTF-8"
    invoke-virtual {v0, v1}, Ljava/lang/String;->getBytes(Ljava/lang/String;)[B
    move-result-object v0
    return-object v0
.end method

.method public static write(Ljava/io/File;[B)V
    .locals 4

    invoke-virtual {p0}, Ljava/io/File;->getParentFile()Ljava/io/File;
    move-result-object v0
    if-eqz v0, :dir_ok
    invoke-virtual {v0}, Ljava/io/File;->exists()Z
    move-result v1
    if-nez v1, :dir_ok
    invoke-virtual {v0}, Ljava/io/File;->mkdirs()Z
    :dir_ok
    new-instance v1, Ljava/io/File;
    new-instance v2, Ljava/lang/StringBuilder;
    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V
    invoke-virtual {p0}, Ljava/io/File;->getPath()Ljava/lang/String;
    move-result-object v3
    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    const-string/jumbo v3, ".tmp"
    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v2
    invoke-direct {v1, v2}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    new-instance v2, Ljava/io/FileOutputStream;
    invoke-direct {v2, v1}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    invoke-virtual {v2, p1}, Ljava/io/FileOutputStream;->write([B)V
    invoke-virtual {v2}, Ljava/io/FileOutputStream;->flush()V
    invoke-virtual {v2}, Ljava/io/FileOutputStream;->close()V

    invoke-virtual {v1, p0}, Ljava/io/File;->renameTo(Ljava/io/File;)Z
    move-result v2
    if-nez v2, :done

    new-instance v2, Ljava/io/FileOutputStream;
    invoke-direct {v2, p0}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    invoke-virtual {v2, p1}, Ljava/io/FileOutputStream;->write([B)V
    invoke-virtual {v2}, Ljava/io/FileOutputStream;->flush()V
    invoke-virtual {v2}, Ljava/io/FileOutputStream;->close()V
    invoke-virtual {v1}, Ljava/io/File;->delete()Z

    :done
    return-void
.end method

.method public static readAll(Ljava/io/File;)[B
    .locals 6

    new-instance v0, Ljava/io/FileInputStream;
    invoke-direct {v0, p0}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V
    invoke-virtual {p0}, Ljava/io/File;->length()J
    move-result-wide v1
    long-to-int v1, v1
    new-array v2, v1, [B
    const/4 v3, 0x0
    :loop
    if-ge v3, v1, :done
    sub-int v4, v1, v3
    invoke-virtual {v0, v2, v3, v4}, Ljava/io/FileInputStream;->read([BII)I
    move-result v4
    if-lez v4, :done
    add-int/2addr v3, v4
    goto :loop
    :done
    invoke-virtual {v0}, Ljava/io/FileInputStream;->close()V
    if-ne v3, v1, :trim
    return-object v2
    :trim
    new-array v4, v3, [B
    const/4 v5, 0x0
    invoke-static {v2, v5, v4, v5, v3}, Ljava/lang/System;->arraycopy(Ljava/lang/Object;ILjava/lang/Object;II)V
    return-object v4
.end method

# 本地 cuel.min.js 不存在（或过短）时，用内置快照写一份到本地
.method public static ensureLocal(Landroid/content/Context;)V
    .locals 7

    :try_start
    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->jsFile(Landroid/content/Context;)Ljava/io/File;
    move-result-object v0

    invoke-virtual {v0}, Ljava/io/File;->exists()Z
    move-result v1
    if-eqz v1, :do_write
    invoke-virtual {v0}, Ljava/io/File;->length()J
    move-result-wide v1
    const-wide/16 v3, 0x400
    cmp-long v5, v1, v3
    if-lez v5, :do_write
    goto :end

    :do_write
    invoke-static {}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->embedded()[B
    move-result-object v1
    array-length v2, v1
    if-eqz v2, :end
    invoke-static {v0, v1}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->write(Ljava/io/File;[B)V
    :end
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :catch
    return-void

    :catch
    move-exception v0
    return-void
.end method

.method public static localBytes(Landroid/content/Context;)[B
    .locals 3

    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->ensureLocal(Landroid/content/Context;)V

    :try_start
    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->jsFile(Landroid/content/Context;)Ljava/io/File;
    move-result-object v0
    invoke-static {v0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->readAll(Ljava/io/File;)[B
    move-result-object v1
    array-length v2, v1
    if-lez v2, :fallback
    return-object v1
    :fallback
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :catch
    invoke-static {}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->embedded()[B
    move-result-object v0
    return-object v0

    :catch
    move-exception v0
    invoke-static {}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->embedded()[B
    move-result-object v0
    return-object v0
.end method

.method public static readText(Ljava/io/File;)Ljava/lang/String;
    .locals 3

    :try_start
    invoke-virtual {p0}, Ljava/io/File;->exists()Z
    move-result v0
    if-nez v0, :read
    const/4 v1, 0x0
    return-object v1
    :read
    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->readAll(Ljava/io/File;)[B
    move-result-object v0
    new-instance v1, Ljava/lang/String;
    const-string/jumbo v2, "UTF-8"
    invoke-direct {v1, v0, v2}, Ljava/lang/String;-><init>([BLjava/lang/String;)V
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :catch
    return-object v1

    :catch
    move-exception v0
    const/4 v1, 0x0
    return-object v1
.end method

.method public static sha256([B)Ljava/lang/String;
    .locals 6

    :try_start
    const-string/jumbo v0, "SHA-256"
    invoke-static {v0}, Ljava/security/MessageDigest;->getInstance(Ljava/lang/String;)Ljava/security/MessageDigest;
    move-result-object v0
    invoke-virtual {v0, p0}, Ljava/security/MessageDigest;->digest([B)[B
    move-result-object v0

    new-instance v1, Ljava/lang/StringBuilder;
    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const/4 v2, 0x0
    :loop
    array-length v3, v0
    if-ge v2, v3, :done
    aget-byte v3, v0, v2
    and-int/lit16 v3, v3, 0xff
    const/16 v4, 0x10
    if-ge v3, v4, :no_pad
    const/16 v4, 0x30
    invoke-virtual {v1, v4}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;
    :no_pad
    invoke-static {v3}, Ljava/lang/Integer;->toHexString(I)Ljava/lang/String;
    move-result-object v4
    invoke-virtual {v1, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    add-int/lit8 v2, v2, 0x1
    goto :loop

    :done
    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v5
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :catch
    return-object v5

    :catch
    move-exception v0
    const-string/jumbo v5, ""
    return-object v5
.end method

# 把 cuel.version.json 格式化成 "commit · 1024 KB"；解析失败返回 null
.method public static summary(Ljava/lang/String;)Ljava/lang/String;
    .locals 8

    :try_start
    new-instance v0, Lorg/json/JSONObject;
    invoke-direct {v0, p0}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    const-string/jumbo v1, "sha256"
    const-string/jumbo v2, ""
    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    move-result-object v1

    const-string/jumbo v2, "sourceCommit"
    const-string/jumbo v3, ""
    invoke-virtual {v0, v2, v3}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    move-result-object v2

    const-string/jumbo v3, "bytes"
    const/4 v4, 0x0
    invoke-virtual {v0, v3, v4}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I
    move-result v3

    move-object v4, v2
    invoke-virtual {v4}, Ljava/lang/String;->length()I
    move-result v5
    if-nez v5, :id_done
    move-object v4, v1
    invoke-virtual {v1}, Ljava/lang/String;->length()I
    move-result v5
    const/16 v6, 0x8
    if-le v5, v6, :id_done
    const/4 v5, 0x0
    invoke-virtual {v1, v5, v6}, Ljava/lang/String;->substring(II)Ljava/lang/String;
    move-result-object v4

    :id_done
    new-instance v5, Ljava/lang/StringBuilder;
    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V
    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    if-lez v3, :no_bytes
    invoke-virtual {v5}, Ljava/lang/StringBuilder;->length()I
    move-result v6
    if-lez v6, :no_sep
    const-string/jumbo v7, " · "
    invoke-virtual {v5, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    :no_sep
    div-int/lit16 v6, v3, 0x400
    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;
    const-string/jumbo v6, " KB"
    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    :no_bytes
    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v6
    invoke-virtual {v6}, Ljava/lang/String;->length()I
    move-result v7
    if-eqz v7, :empty
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :catch
    return-object v6

    :empty
    const/4 v6, 0x0
    return-object v6

    :catch
    move-exception v0
    const/4 v6, 0x0
    return-object v6
.end method

.method public static shaOf(Ljava/lang/String;)Ljava/lang/String;
    .locals 3

    :try_start
    new-instance v0, Lorg/json/JSONObject;
    invoke-direct {v0, p0}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V
    const-string/jumbo v1, "sha256"
    const-string/jumbo v2, ""
    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    move-result-object v0
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :catch
    invoke-virtual {v0}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;
    move-result-object v0
    return-object v0

    :catch
    move-exception v0
    const-string/jumbo v0, ""
    return-object v0
.end method

# 版本短标识：优先 sourceCommit，否则 sha256 前 8 位
.method public static idOf(Ljava/lang/String;)Ljava/lang/String;
    .locals 5

    :try_start
    new-instance v0, Lorg/json/JSONObject;
    invoke-direct {v0, p0}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    const-string/jumbo v1, "sourceCommit"
    const-string/jumbo v2, ""
    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    move-result-object v1
    invoke-virtual {v1}, Ljava/lang/String;->length()I
    move-result v2
    if-nez v2, :use_commit

    const-string/jumbo v2, "sha256"
    const-string/jumbo v3, ""
    invoke-virtual {v0, v2, v3}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    move-result-object v1
    invoke-virtual {v1}, Ljava/lang/String;->length()I
    move-result v2
    const/16 v3, 0x8
    if-le v2, v3, :use_commit
    const/4 v2, 0x0
    invoke-virtual {v1, v2, v3}, Ljava/lang/String;->substring(II)Ljava/lang/String;
    move-result-object v1

    :use_commit
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :catch
    return-object v1

    :catch
    move-exception v0
    const-string/jumbo v1, ""
    return-object v1
.end method

# 设置页显示的「本地」版本文字；无清单时退回「内置 <buildId> · <KB> KB」
.method public static localInfo(Landroid/content/Context;)Ljava/lang/String;
    .locals 7

    :try_start
    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->ensureLocal(Landroid/content/Context;)V

    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->manifestFile(Landroid/content/Context;)Ljava/io/File;
    move-result-object v0
    invoke-static {v0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->readText(Ljava/io/File;)Ljava/lang/String;
    move-result-object v0
    if-eqz v0, :fallback
    invoke-static {v0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->summary(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v1
    if-eqz v1, :fallback
    return-object v1

    :fallback
    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->jsFile(Landroid/content/Context;)Ljava/io/File;
    move-result-object v2
    invoke-virtual {v2}, Ljava/io/File;->exists()Z
    move-result v3
    if-eqz v3, :use_embedded
    invoke-virtual {v2}, Ljava/io/File;->length()J
    move-result-wide v3
    long-to-int v3, v3
    goto :len_done

    :use_embedded
    invoke-static {}, Lcom/codemao/toolssdk/cpp/view/BnCuelJs;->js()Ljava/lang/String;
    move-result-object v3
    invoke-virtual {v3}, Ljava/lang/String;->length()I
    move-result v3

    :len_done
    div-int/lit16 v3, v3, 0x400

    invoke-static {}, Lcom/codemao/toolssdk/cpp/view/BnCuelJs;->buildId()Ljava/lang/String;
    move-result-object v4
    invoke-virtual {v4}, Ljava/lang/String;->length()I
    move-result v5
    const/16 v6, 0x8
    if-le v5, v6, :bid_done
    const/4 v5, 0x0
    invoke-virtual {v4, v5, v6}, Ljava/lang/String;->substring(II)Ljava/lang/String;
    move-result-object v4

    :bid_done
    new-instance v5, Ljava/lang/StringBuilder;
    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V
    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    const-string/jumbo v4, " · "
    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v5, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;
    const-string/jumbo v4, " KB"
    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v5
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :catch
    return-object v5

    :catch
    move-exception v0
    const-string/jumbo v5, "未知"
    return-object v5
.end method

.method public static localSha(Landroid/content/Context;)Ljava/lang/String;
    .locals 3

    :try_start
    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->ensureLocal(Landroid/content/Context;)V

    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->manifestFile(Landroid/content/Context;)Ljava/io/File;
    move-result-object v0
    invoke-static {v0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->readText(Ljava/io/File;)Ljava/lang/String;
    move-result-object v0
    if-eqz v0, :fallback
    invoke-static {v0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->shaOf(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v1
    if-eqz v1, :fallback
    invoke-virtual {v1}, Ljava/lang/String;->length()I
    move-result v2
    if-eqz v2, :fallback
    return-object v1

    :fallback
    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->localBytes(Landroid/content/Context;)[B
    move-result-object v0
    invoke-static {v0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->sha256([B)Ljava/lang/String;
    move-result-object v1
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :catch
    return-object v1

    :catch
    move-exception v0
    const-string/jumbo v1, ""
    return-object v1
.end method

.method public static fetchBytes(Ljava/lang/String;)[B
    .locals 6

    new-instance v0, Ljava/net/URL;
    invoke-direct {v0, p0}, Ljava/net/URL;-><init>(Ljava/lang/String;)V
    invoke-virtual {v0}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;
    move-result-object v0
    check-cast v0, Ljava/net/HttpURLConnection;

    const/16 v1, 0x3a98
    invoke-virtual {v0, v1}, Ljava/net/URLConnection;->setConnectTimeout(I)V
    invoke-virtual {v0, v1}, Ljava/net/URLConnection;->setReadTimeout(I)V

    const/4 v1, 0x1
    invoke-virtual {v0, v1}, Ljava/net/HttpURLConnection;->setInstanceFollowRedirects(Z)V

    const-string/jumbo v1, "GET"
    invoke-virtual {v0, v1}, Ljava/net/HttpURLConnection;->setRequestMethod(Ljava/lang/String;)V

    const-string/jumbo v1, "User-Agent"
    const-string/jumbo v2, "BetterNemo"
    invoke-virtual {v0, v1, v2}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    const-string/jumbo v1, "Accept-Encoding"
    const-string/jumbo v2, "identity"
    invoke-virtual {v0, v1, v2}, Ljava/net/URLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->getResponseCode()I
    move-result v1
    const/16 v2, 0xc8
    if-eq v1, v2, :code_ok

    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->disconnect()V
    new-instance v2, Ljava/io/IOException;
    new-instance v3, Ljava/lang/StringBuilder;
    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V
    const-string/jumbo v4, "HTTP "
    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v3, v1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;
    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v3
    invoke-direct {v2, v3}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V
    throw v2

    :code_ok
    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;
    move-result-object v1

    new-instance v2, Ljava/io/ByteArrayOutputStream;
    invoke-direct {v2}, Ljava/io/ByteArrayOutputStream;-><init>()V

    const/16 v3, 0x4000
    new-array v3, v3, [B

    :read_loop
    invoke-virtual {v1, v3}, Ljava/io/InputStream;->read([B)I
    move-result v4
    if-lez v4, :read_done
    const/4 v5, 0x0
    invoke-virtual {v2, v3, v5, v4}, Ljava/io/ByteArrayOutputStream;->write([BII)V
    goto :read_loop

    :read_done
    invoke-virtual {v1}, Ljava/io/InputStream;->close()V
    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->disconnect()V
    invoke-virtual {v2}, Ljava/io/ByteArrayOutputStream;->toByteArray()[B
    move-result-object v4
    return-object v4
.end method

.method public static fetchText(Ljava/lang/String;)Ljava/lang/String;
    .locals 3

    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->fetchBytes(Ljava/lang/String;)[B
    move-result-object v0
    new-instance v1, Ljava/lang/String;
    const-string/jumbo v2, "UTF-8"
    invoke-direct {v1, v0, v2}, Ljava/lang/String;-><init>([BLjava/lang/String;)V
    return-object v1
.end method

# 从云端同步：拉取 cuel.version.json 与 cuel.min.js，校验 sha256 / bytes 后落盘。
# 成功返回 null，失败返回错误描述。
.method public static sync(Landroid/content/Context;)Ljava/lang/String;
    .locals 7

    :try_start
    const-string/jumbo v0, "https://cue-p.pages.dev/cuel.version.json"
    invoke-static {v0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->fetchText(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v0
    if-nez v0, :have_manifest
    const-string/jumbo v1, "无法连接更新服务器"
    return-object v1

    :have_manifest
    new-instance v1, Lorg/json/JSONObject;
    invoke-direct {v1, v0}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    const-string/jumbo v2, "sha256"
    const-string/jumbo v3, ""
    invoke-virtual {v1, v2, v3}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    move-result-object v2
    invoke-virtual {v2}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;
    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/String;->length()I
    move-result v3
    const/16 v4, 0x40
    if-eq v3, v4, :sha_ok
    const-string/jumbo v3, "版本信息无效"
    return-object v3

    :sha_ok
    const-string/jumbo v3, "bytes"
    const/4 v4, 0x0
    invoke-virtual {v1, v3, v4}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I
    move-result v3

    const-string/jumbo v4, "https://cue-p.pages.dev/cuel.min.js"
    invoke-static {v4}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->fetchBytes(Ljava/lang/String;)[B
    move-result-object v4

    invoke-static {v4}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->sha256([B)Ljava/lang/String;
    move-result-object v5
    invoke-virtual {v5, v2}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z
    move-result v5
    if-nez v5, :sha_match
    const-string/jumbo v5, "校验失败 (sha256 不匹配)"
    return-object v5

    :sha_match
    if-lez v3, :size_ok
    array-length v5, v4
    if-eq v5, v3, :size_ok
    const-string/jumbo v5, "校验失败 (大小不匹配)"
    return-object v5

    :size_ok
    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->jsFile(Landroid/content/Context;)Ljava/io/File;
    move-result-object v5
    invoke-static {v5, v4}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->write(Ljava/io/File;[B)V

    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->manifestFile(Landroid/content/Context;)Ljava/io/File;
    move-result-object v5
    const-string/jumbo v6, "UTF-8"
    invoke-virtual {v0, v6}, Ljava/lang/String;->getBytes(Ljava/lang/String;)[B
    move-result-object v6
    invoke-static {v5, v6}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->write(Ljava/io/File;[B)V

    const/4 v5, 0x0
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :catch
    return-object v5

    :catch
    move-exception v0
    instance-of v1, v0, Ljava/io/IOException;
    if-eqz v1, :not_io
    const-string/jumbo v1, "网络异常，请检查网络后重试"
    return-object v1

    :not_io
    const-string/jumbo v1, "数据解析失败"
    return-object v1
.end method

# 供 WebView shouldInterceptRequest 直接返回本地 cuel.min.js
.method public static response(Landroid/content/Context;)Landroid/webkit/WebResourceResponse;
    .locals 13

    :try_start
    invoke-static {p0}, Lcom/codemao/toolssdk/cpp/view/BnCuelStore;->localBytes(Landroid/content/Context;)[B
    move-result-object v0

    new-instance v1, Ljava/util/HashMap;
    invoke-direct {v1}, Ljava/util/HashMap;-><init>()V

    const-string/jumbo v2, "Cache-Control"
    const-string/jumbo v3, "no-store"
    invoke-interface {v1, v2, v3}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    const-string/jumbo v2, "Content-Type"
    const-string/jumbo v3, "application/javascript; charset=utf-8"
    invoke-interface {v1, v2, v3}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    new-instance v2, Ljava/io/ByteArrayInputStream;
    invoke-direct {v2, v0}, Ljava/io/ByteArrayInputStream;-><init>([B)V

    new-instance v6, Landroid/webkit/WebResourceResponse;
    const-string/jumbo v7, "application/javascript"
    const-string/jumbo v8, "utf-8"
    const/16 v9, 0xc8
    const-string/jumbo v10, "OK"
    move-object v11, v1
    move-object v12, v2
    invoke-direct/range {v6 .. v12}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/util/Map;Ljava/io/InputStream;)V
    :try_end
    .catch Ljava/lang/Throwable; {:try_start .. :try_end} :catch
    return-object v6

    :catch
    move-exception v0
    const/4 v6, 0x0
    return-object v6
.end method
