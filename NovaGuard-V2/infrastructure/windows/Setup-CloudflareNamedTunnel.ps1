# NovaGuard V2 — Permanent Cloudflare Named Tunnel Setup (NO temporary trycloudflare.com)
param(
    [Parameter(Mandatory=$true)][string]$TunnelName,
    [Parameter(Mandatory=$true)][string]$DomainHostname,
    [int]$LocalPort = 3000
)

Write-Host "=== NovaGuard Cloudflare Named Tunnel Kurulumu ===" -ForegroundColor Cyan
if (-not (Get-Command cloudflared -ErrorAction SilentlyContinue)) {
    winget install -e --id Cloudflare.cloudflared --accept-package-agreements --accept-source-agreements
}

Write-Host "1) Cloudflare hesabiniza tarayici uzerinden giris yapin..."
cloudflared tunnel login

Write-Host "2) Kalici tunel olusturuluyor: $TunnelName"
cloudflared tunnel create $TunnelName

Write-Host "3) DNS kaydi baglaniyor: $DomainHostname"
cloudflared tunnel route dns $TunnelName $DomainHostname

$configDir = "$env:USERPROFILE\.cloudflared"
$configFile = "$configDir\novaguard-config.yml"
@"
tunnel: $TunnelName
ingress:
  - hostname: $DomainHostname
    service: http://localhost:$LocalPort
  - service: http_status:404
"@ | Set-Content $configFile -Encoding UTF8

Write-Host "4) Cloudflare Tunnel Windows Servisi olarak kuruluyor (otomatik yeniden baglanma)..."
cloudflared --config $configFile service install
Start-Service cloudflared
Write-Host "TAMAMLANDI! Kalici HTTPS adresiniz: https://$DomainHostname" -ForegroundColor Green
