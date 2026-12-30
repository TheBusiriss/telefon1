package com.novaguard.security.service

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.os.IBinder
import androidx.core.app.NotificationCompat

class RemoteSupportForegroundService : Service() {
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val channel = NotificationChannel("ng_support", "NovaGuard Uzaktan Destek", NotificationManager.IMPORTANCE_HIGH)
        getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        val notif = NotificationCompat.Builder(this, "ng_support")
            .setContentTitle("NovaGuard Uzaktan Destek Aktif")
            .setContentText("Açık onayınızla paylaşım sürüyor. İstediğiniz zaman kapatabilirsiniz.")
            .setSmallIcon(android.R.drawable.ic_menu_view)
            .setOngoing(true)
            .build()
        startForeground(2002, notif)
        return START_NOT_STICKY
    }
    override fun onBind(intent: Intent?): IBinder? = null
}
