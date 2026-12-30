package com.novaguard.security.data.security

import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import dagger.hilt.android.qualifiers.ApplicationContext
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class KeystoreSessionManager @Inject constructor(
    @ApplicationContext private val context: Context
) {
    private val prefs by lazy {
        val masterKey = MasterKey.Builder(context).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build()
        EncryptedSharedPreferences.create(
            context,
            "novaguard_v2_secure_store",
            masterKey,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
        )
    }

    fun saveSetupStep(step: Int) = prefs.edit().putInt("setup_step", step).apply()
    fun getSetupStep(): Int = prefs.getInt("setup_step", 1)

    fun saveAuthSession(accessToken: String, refreshToken: String, accountEmail: String, rememberMe: Boolean) {
        prefs.edit()
            .putString("access_token", accessToken)
            .putString("refresh_token", refreshToken)
            .putString("account_email", accountEmail)
            .putBoolean("remember_me", rememberMe)
            .apply()
    }

    fun saveDeviceIdentity(deviceId: String, deviceSecret: String, customName: String) {
        prefs.edit()
            .putString("device_id", deviceId)
            .putString("device_secret", deviceSecret)
            .putString("device_name", customName)
            .putBoolean("setup_complete", true)
            .apply()
    }

    fun isSetupComplete(): Boolean = prefs.getBoolean("setup_complete", false)
    fun getAccountEmail(): String? = prefs.getString("account_email", null)
    fun getDeviceName(): String? = prefs.getString("device_name", null)
    fun getAccessToken(): String? = prefs.getString("access_token", null)

    fun clearSessionOnly() {
        prefs.edit().remove("access_token").remove("refresh_token").apply()
    }
}
