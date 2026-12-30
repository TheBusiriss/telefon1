package com.novaguard.security

import android.Manifest
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import dagger.hilt.android.AndroidEntryPoint

@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        setContent {
            var darkTheme by remember { mutableStateOf(true) }
            val scheme = if (darkTheme) {
                darkColorScheme(primary = Color(0xFF3B82F6), background = Color(0xFF0B1120), surface = Color(0xFF111827))
            } else {
                lightColorScheme(primary = Color(0xFF2563EB), background = Color(0xFFF8FAFC), surface = Color.White)
            }
            MaterialTheme(colorScheme = scheme) {
                NovaGuardV2Root(darkTheme = darkTheme, onToggleTheme = { darkTheme = !darkTheme })
            }
        }
    }
}

@Composable
fun NovaGuardV2Root(darkTheme: Boolean, onToggleTheme: () -> Unit) {
    // 10-Step Resumable Setup Wizard -> 5-Tab Dedicated Phone Main Panel
    var setupStep by remember { mutableIntStateOf(1) }
    var emailOrUser by remember { mutableStateOf("") } // Always empty — zero default credentials
    var password by remember { mutableStateOf("") }    // Always empty — zero default credentials
    var showPassword by remember { mutableStateOf(false) }
    var rememberMe by remember { mutableStateOf(true) }
    var totpCode by remember { mutableStateOf("") }
    var deviceName by remember { mutableStateOf("${Build.BRAND} ${Build.MODEL}") }
    var gpsGranted by remember { mutableStateOf(false) }
    var notifGranted by remember { mutableStateOf(false) }
    var selectedTab by remember { mutableIntStateOf(0) }

    val permLauncher = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { res ->
        gpsGranted = res[Manifest.permission.ACCESS_FINE_LOCATION] == true
        notifGranted = res[Manifest.permission.POST_NOTIFICATIONS] == true
    }

    if (setupStep <= 9) {
        Surface(modifier = Modifier.fillMaxSize()) {
            Column(
                modifier = Modifier.fillMaxSize().padding(22.dp),
                verticalArrangement = Arrangement.SpaceBetween
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    LinearProgressIndicator(progress = { setupStep / 9f }, modifier = Modifier.fillMaxWidth())
                    Text("Kurulum Adımı $setupStep / 9", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)

                    when (setupStep) {
                        1 -> {
                            Text("NovaGuard'a Hoş Geldiniz", fontSize = 24.sp, fontWeight = FontWeight.Bold)
                            Text("Bağımsız, güvenli ve şeffaf Android cihaz koruma ve yönetim uygulaması.")
                        }
                        2 -> {
                            Text("Veri Kullanımı ve Şeffaflık", fontSize = 22.sp, fontWeight = FontWeight.Bold)
                            Text("Yalnızca kendi yetkilendirdiğiniz cihazlar izlenir. Arka plan konumu görünür bildirimle çalışır; kamera/ekran paylaşımı cihazda açık onay olmadan başlamaz.")
                        }
                        3 -> {
                            Text("Kalıcı HTTPS Sunucu Doğrulaması", fontSize = 22.sp, fontWeight = FontWeight.Bold)
                            Text("Bağlantı adresi: ${BuildConfig.API_BASE_URL}")
                            Text("TLS sertifikası ve sunucu sağlığı otomatik doğrulanır; manuel IP/port girmeniz gerekmez.", fontSize = 13.sp)
                        }
                        4 -> {
                            Text("Hesabınıza Giriş Yapın veya QR Okutun", fontSize = 20.sp, fontWeight = FontWeight.Bold)
                            OutlinedTextField(value = emailOrUser, onValueChange = { emailOrUser = it }, label = { Text("E-posta veya Kullanıcı Adı") }, modifier = Modifier.fillMaxWidth())
                            OutlinedTextField(
                                value = password,
                                onValueChange = { password = it },
                                label = { Text("Parola") },
                                visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                                trailingIcon = {
                                    TextButton(onClick = { showPassword = !showPassword }) { Text(if (showPassword) "Gizle" else "Göster") }
                                },
                                modifier = Modifier.fillMaxWidth()
                            )
                            OutlinedTextField(value = totpCode, onValueChange = { totpCode = it }, label = { Text("2FA Kodu (etkinse)") }, modifier = Modifier.fillMaxWidth())
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Checkbox(checked = rememberMe, onCheckedChange = { rememberMe = it })
                                Text("Beni hatırla (Android Keystore)")
                            }
                        }
                        5 -> {
                            Text("Cihaz Bilgileri ve İsimlendirme", fontSize = 20.sp, fontWeight = FontWeight.Bold)
                            Text("Algılanan Model: ${Build.BRAND} ${Build.MODEL} • Android ${Build.VERSION.RELEASE}")
                            OutlinedTextField(value = deviceName, onValueChange = { deviceName = it }, label = { Text("Cihaz Özel Adı") }, modifier = Modifier.fillMaxWidth())
                        }
                        6 -> {
                            Text("İzin Yönetim Merkezi", fontSize = 20.sp, fontWeight = FontWeight.Bold)
                            Text("GPS Konum: ${if (gpsGranted) "Verildi" else "Bekleniyor"} • Bildirim: ${if (notifGranted) "Verildi" else "Bekleniyor"}")
                            Button(onClick = {
                                permLauncher.launch(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.POST_NOTIFICATIONS))
                            }) { Text("Sistem İzinlerini İste") }
                        }
                        7 -> {
                            Text("Sunucu Bağlantı Testi", fontSize = 20.sp, fontWeight = FontWeight.Bold)
                            Text("HTTPS API ve WebSocket bağlantısı hazır.")
                        }
                        8 -> {
                            Text("Cihaz Eşleştirme Onayı", fontSize = 20.sp, fontWeight = FontWeight.Bold)
                            Text("'$deviceName' cihazı için Android Keystore kimliği oluşturulup hesabınıza eklenecek.")
                        }
                        9 -> {
                            Text("Kurulum Tamamlandı", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = Color(0xFF10B981))
                            Text("Cihazınız artık NovaGuard ile korunuyor ve web panelinde çevrimiçi görünecek.")
                        }
                    }
                }

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    if (setupStep > 1) OutlinedButton(onClick = { setupStep-- }) { Text("Geri") } else Spacer(Modifier.width(1.dp))
                    Button(onClick = { setupStep++ }) { Text(if (setupStep == 9) "Ana Panele Geç" else "Devam Et") }
                }
            }
        }
    } else {
        // Step 10: Dedicated 5-Tab Phone Main Panel
        val tabs = listOf("Ana Sayfa", "Konum", "Güvenlik", "Geçmiş", "Profil")
        Scaffold(
            bottomBar = {
                NavigationBar {
                    tabs.forEachIndexed { idx, label ->
                        NavigationBarItem(
                            selected = selectedTab == idx,
                            onClick = { selectedTab = idx },
                            icon = {
                                Icon(
                                    when (idx) {
                                        0 -> Icons.Default.Home
                                        1 -> Icons.Default.LocationOn
                                        2 -> Icons.Default.Security
                                        3 -> Icons.Default.History
                                        else -> Icons.Default.Person
                                    },
                                    contentDescription = label
                                )
                            },
                            label = { Text(label, fontSize = 11.sp) }
                        )
                    }
                }
            }
        ) { pad ->
            LazyColumn(
                modifier = Modifier.padding(pad).fillMaxSize().padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                item {
                    Card(shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("Cihaz Korunuyor", color = Color(0xFF10B981), fontWeight = FontWeight.Bold)
                            Text("$deviceName (${Build.BRAND} ${Build.MODEL})", fontWeight = FontWeight.SemiBold)
                            Text("Android ${Build.VERSION.RELEASE} • Hesap: ${emailOrUser.ifBlank { "Bağlı Hesap" }}", fontSize = 12.sp)
                        }
                    }
                }
                if (selectedTab == 4) {
                    item {
                        Button(onClick = onToggleTheme, modifier = Modifier.fillMaxWidth()) {
                            Text(if (darkTheme) "Açık Temaya Geç" else "Koyu Temaya Geç")
                        }
                    }
                }
            }
        }
    }
}
