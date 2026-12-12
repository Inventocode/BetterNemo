// apksig 的极简命令行包装。
//
// `apksig.jar` 只是签名库，没有 main class（apksigner 那个 CLI 在 Android SDK 的 build-tools 里，
// 本机没装）。与其依赖 SDK，不如自己编译这十几行，用 SDK 同一套 ApkSigner 出 v1+v2 签名。
//
//   javac -cp apksig.jar -d <outDir> Signer.java
//   java -cp "apksig.jar<path.sep><outDir>" Signer <in.apk> <out.apk> <cert.pem> <key.pk8> [minSdk]
//
// 参数顺序刻意写成「输入 → 输出 → 证书 → 私钥」，避免像旧脚本那样前两个参数都是"输入类"文件。

import com.android.apksig.ApkSigner;

import java.io.File;
import java.io.FileInputStream;
import java.nio.file.Files;
import java.security.KeyFactory;
import java.security.PrivateKey;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.security.spec.PKCS8EncodedKeySpec;
import java.util.Collections;

public class Signer {
    public static void main(String[] args) throws Exception {
        if (args.length < 4) {
            System.err.println("usage: Signer <in.apk> <out.apk> <cert.pem> <key.pk8> [minSdk]");
            System.exit(2);
        }
        File in = new File(args[0]);
        File out = new File(args[1]);
        File pem = new File(args[2]);
        File pk8 = new File(args[3]);
        int minSdk = args.length > 4 ? Integer.parseInt(args[4]) : 21;

        for (File f : new File[] { in, pem, pk8 }) {
            if (!f.isFile()) {
                System.err.println("缺少文件: " + f.getPath());
                System.exit(2);
            }
        }

        X509Certificate cert;
        try (FileInputStream fis = new FileInputStream(pem)) {
            cert = (X509Certificate) CertificateFactory.getInstance("X.509").generateCertificate(fis);
        }
        PrivateKey key = KeyFactory.getInstance("RSA")
                .generatePrivate(new PKCS8EncodedKeySpec(Files.readAllBytes(pk8.toPath())));

        ApkSigner.SignerConfig config = new ApkSigner.SignerConfig.Builder(
                "better-nemo-dev", key, Collections.singletonList(cert)).build();

        new ApkSigner.Builder(Collections.singletonList(config))
                .setInputApk(in)
                .setOutputApk(out)
                .setV1SigningEnabled(true)
                .setV2SigningEnabled(true)
                .setV3SigningEnabled(false)
                .setMinSdkVersion(minSdk)
                .build()
                .sign();

        System.out.println("[sign] " + out.getName() + " (" + out.length() + " bytes, " + cert.getSubjectX500Principal().getName() + ")");
    }
}
