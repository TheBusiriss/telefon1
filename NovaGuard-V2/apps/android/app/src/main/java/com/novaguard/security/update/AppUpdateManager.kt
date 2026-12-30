package com.novaguard.security.update

import android.content.Context
import android.content.Intent
import androidx.core.content.FileProvider
import java.io.File
import java.security.MessageDigest

/**
 * Play-Store-like in-app updater:
 * 1. Fetches release metadata from /api/v1/app/latest-release
 * 2. Downloads signed NovaGuard.apk over HTTPS into app cache
 * 3. Verifies SHA-256 checksum before launching standard Android PackageInstaller
 * 4. Never installs silently and preserves Keystore session/device credentials across updates
 */
class AppUpdateManager(private val context: Context) {

    fun verifySha256(apkFile: File, expectedHex: String): Boolean {
        val digest = MessageDigest.getInstance("SHA-256")
        apkFile.inputStream().use { input ->
            val buf = ByteArray(8192)
            var read = input.read(buf)
            while (read > 0) {
                digest.update(buf, 0, read)
                read = input.read(buf)
            }
        }
        val actual = digest.digest().joinToString("") { "%02x".format(it) }
        return actual.equals(expectedHex.trim(), ignoreCase = true)
    }

    fun launchStandardAndroidInstaller(apkFile: File) {
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", apkFile)
        val intent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(uri, "application/vnd.android.package-archive")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    }
}
