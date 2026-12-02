<#
.SYNOPSIS
  Interactive helper to generate the Android Play Store upload keystore locally
  and print base64 + gradle property templates without hardcoding secrets.
#>
param(
  [string]$OutFile = "$PSScriptRoot\..\apps\mobile\android\app\wakeru-upload.keystore",
  [string]$Alias = "wakeru-upload"
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command keytool -ErrorAction SilentlyContinue)) {
  Write-Error "JDK 'keytool' not found in PATH. Install JDK 17+ or add JDK bin/ to PATH."
}

$resolvedOut = [System.IO.Path]::GetFullPath($OutFile)
if (Test-Path $resolvedOut) {
  Write-Warning "Keystore already exists at $resolvedOut. Delete or pass -OutFile to create a new one."
  exit 1
}

Write-Host "Generating RSA-2048 Play Store upload keystore at: $resolvedOut" -ForegroundColor Cyan
& keytool -genkeypair -v -storetype PKCS12 -keystore $resolvedOut -alias $Alias -keyalg RSA -keysize 2048 -validity 10000

if ($LASTEXITCODE -ne 0) {
  Write-Error "keytool failed with exit code $LASTEXITCODE"
}

$bytes = [System.IO.File]::ReadAllBytes($resolvedOut)
$b64 = [Convert]::ToBase64String($bytes)

Write-Host "`n=== SETUP COMPLETE (DO NOT COMMIT .keystore FILES) ===" -ForegroundColor Green
Write-Host "1) Local builds -> add to ~/.gradle/gradle.properties (or apps/mobile/android/gradle.properties):"
Write-Host "   MYAPP_UPLOAD_STORE_FILE=wakeru-upload.keystore"
Write-Host "   MYAPP_UPLOAD_KEY_ALIAS=$Alias"
Write-Host "   MYAPP_UPLOAD_STORE_PASSWORD=<your-store-password>"
Write-Host "   MYAPP_UPLOAD_KEY_PASSWORD=<your-key-password>"
Write-Host "`n2) GitHub Actions secret MYAPP_UPLOAD_KEYSTORE_BASE64 length: $($b64.Length) chars"
$b64Out = "$resolvedOut.base64.txt"
[System.IO.File]::WriteAllText($b64Out, $b64)
Write-Host "   Saved base64 string to $b64Out (copy to GitHub Secrets, then delete the .base64.txt file)."
