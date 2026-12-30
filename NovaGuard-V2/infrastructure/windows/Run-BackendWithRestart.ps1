# Crash-resilient wrapper that keeps NovaGuard Backend running & logs output
$RootDir = (Resolve-Path "$PSScriptRoot\..\..").Path
$LogFile = Join-Path $RootDir "logs\novaguard-server.log"
New-Item -ItemType Directory -Force -Path (Split-Path $LogFile) | Out-Null

while ($true) {
    "[$(Get-Date -Format o)] Starting NovaGuard V2 Backend..." | Add-Content $LogFile
    Set-Location $RootDir
    node apps/api/dist/main.js *>> $LogFile
    "[$(Get-Date -Format o)] Backend exited with code $LASTEXITCODE. Restarting in 5s..." | Add-Content $LogFile
    Start-Sleep -Seconds 5
}
