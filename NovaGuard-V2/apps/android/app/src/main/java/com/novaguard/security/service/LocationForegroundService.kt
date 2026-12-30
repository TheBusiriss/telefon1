package com.novaguard.security.service

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.os.IBinder
import androidx.core.app.NotificationCompat

class LocationForegroundService : Service() {
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val channel = NotificationChannel("ng_loc", "NovaGuard Konum Koruması", NotificationManager.IMPORTANCE_LOW)
        getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        val notif = NotificationCompat.Builder(this, "ng_loc")
            .setContentTitle("NovaGuard — Cihaz Korunuyor")
            .setContentText("Yetkilendirilmiş arka plan konum paylaşımı etkin.")
            .setSmallIcon(android.R.drawable.ic_menu_mylocation)
            .setOngoing(true)
            .build()
        startForeground(2001, notif)
        return START_STICKY
    }
    override fun onBind(intent: Intent?): IBinder? = null
}
