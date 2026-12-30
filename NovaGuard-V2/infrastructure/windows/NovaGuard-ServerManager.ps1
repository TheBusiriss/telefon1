# NovaGuard V2 — Unified Windows Server Management Console
# Supports: Install, Start, Stop, Restart, Enable/Disable Auto-Start (Task Scheduler / SYSTEM), Status, Port Check, Health Check, Logs
$RootDir = (Resolve-Path "$PSScriptRoot\..\..").Path
$LogDir = Join-Path $RootDir "logs"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$TaskName = "NovaGuardV2BackendService"
$Port = 3000

function Test-PortConflict {
    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    if ($conn) {
        Write-Host "Port $Port su anda PID $($conn.OwningProcess) tarafindan dinleniyor." -ForegroundColor Yellow
    } else {
        Write-Host "Port $Port bos (cakisma yok)." -ForegroundColor Green
    }
}

function Show-Health {
    try {
        $res = Invoke-RestMethod -Uri "http://localhost:$Port/api/v1/health" -TimeoutSec 3
        Write-Host "Saglik Kontrolu: OK ($($res.status)) — $($res.time)" -ForegroundColor Green
    } catch {
        Write-Host "Saglik Kontrolu: ERISILEMIYOR (Sunucu kapali olabilir)" -ForegroundColor Red
    }
}

function Enable-AutoStart {
    $runner = Join-Path $RootDir "infrastructure\windows\Run-BackendWithRestart.ps1"
    $action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$runner`""
    $trigger = New-ScheduledTaskTrigger -AtStartup
    $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1)
    $principal = New-ScheduledTaskPrincipal -UserId "SYSTEM" -LogonType ServiceAccount -RunLevel Highest
    Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Force | Out-Null
    Write-Host "Otomatik baslatma SYSTEM servis gorevi olarak etkinlestirildi (oturum acilmasa bile calisir)." -ForegroundColor Green
}

function Disable-AutoStart {
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
    Write-Host "Otomatik baslatma kaldirildi." -ForegroundColor Yellow
}

while ($true) {
    Write-Host "`n================ NOVAGUARD V2 SUNUCU YONETIMI ================" -ForegroundColor Cyan
    Write-Host "1) NovaGuard Kurulum & Port Kontrolu"
    Write-Host "2) Sunucuyu Baslat"
    Write-Host "3) Sunucuyu Durdur"
    Write-Host "4) Sunucuyu Yeniden Baslat"
    Write-Host "5) Otomatik Baslatmayi Etkinlestir (Windows Startup / SYSTEM)"
    Write-Host "6) Otomatik Baslatmayi Kapat"
    Write-Host "7) Sunucu Durumu & Saglik Kontrolu"
    Write-Host "8) Loglari Goruntule"
    Write-Host "0) Cikis"
    $c = Read-Host "Seciminiz"

    switch ($c) {
        "1" { Test-PortConflict; Write-Host "Kurulum dizini: $RootDir" }
        "2" { Start-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue; Start-Sleep 2; Show-Health }
        "3" { Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue; Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force; Write-Host "Durduruldu." }
        "4" { Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue; Start-Sleep 1; Start-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue; Start-Sleep 2; Show-Health }
        "5" { Enable-AutoStart }
        "6" { Disable-AutoStart }
        "7" { Test-PortConflict; Show-Health; Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue | Format-Table TaskName, State }
        "8" { Get-Content (Join-Path $LogDir "novaguard-server.log") -Tail 40 -ErrorAction SilentlyContinue }
        "0" { break }
    }
}
