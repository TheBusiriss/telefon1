package com.novaguard.security.receiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/**
 * Re-schedules authorized WorkManager sync jobs after device reboot within Android OS limits.
 */
class BootRestoreReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED) {
            // Re-register authorized periodic sync worker if user previously enabled protection
        }
    }
}
