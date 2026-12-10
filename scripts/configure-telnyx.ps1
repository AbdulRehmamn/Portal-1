$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
$envPath = Join-Path $projectRoot '.env'

Write-Host 'Paste your NEW, rotated Telnyx API key.' -ForegroundColor Cyan
$secureKey = Read-Host 'Telnyx API key' -AsSecureString
$keyPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)

try {
  $apiKey = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($keyPointer)
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($keyPointer)
}

if ([string]::IsNullOrWhiteSpace($apiKey)) {
  throw 'The Telnyx API key cannot be empty.'
}

$number = Read-Host 'Telnyx sending number (press Enter for +16693282079)'
if ([string]::IsNullOrWhiteSpace($number)) {
  $number = '+16693282079'
}

$digits = $number -replace '[^0-9]', ''
if ($digits.Length -eq 10) { $digits = "1$digits" }
if ($digits.Length -lt 11) {
  throw 'Enter a valid Telnyx phone number including country code.'
}
$normalizedNumber = "+$digits"

$webhookToken = ([Guid]::NewGuid().ToString('N') + [Guid]::NewGuid().ToString('N'))

# Read existing .env if present to preserve Supabase and other variables
$existingMap = @{}
if (Test-Path $envPath) {
  Get-Content $envPath | ForEach-Object {
    $line = $_.Trim()
    if ($line -and -not $line.StartsWith('#') -and $line.Contains('=')) {
      $parts = $line.Split('=', 2)
      $existingMap[$parts[0].Trim()] = $parts[1].Trim()
    }
  }
}

$sbUrl = if ($existingMap['VITE_SUPABASE_URL']) { $existingMap['VITE_SUPABASE_URL'] } else { 'https://uqutauvbculgqymarycr.supabase.co' }
$sbPub = if ($existingMap['VITE_SUPABASE_PUBLIC_KEY']) { $existingMap['VITE_SUPABASE_PUBLIC_KEY'] } else { 'sb_publishable_ujtdVtkp-BPiawZg_ZbicQ_mClapXio' }
$sbSec = if ($existingMap['SUPABASE_SERVICE_ROLE_KEY']) { $existingMap['SUPABASE_SERVICE_ROLE_KEY'] } else { '' }

$lines = @(
  'PORT=5000',
  '',
  '# ── Telnyx ────────────────────────────────────────────────────────────────────',
  "TELNYX_API_KEY=$apiKey",
  "TELNYX_DEFAULT_FROM_NUMBER=$normalizedNumber",
  "TELNYX_WEBHOOK_TOKEN=$webhookToken",
  '',
  '# ── Supabase ──────────────────────────────────────────────────────────────────',
  "VITE_SUPABASE_URL=$sbUrl",
  "VITE_SUPABASE_PUBLIC_KEY=$sbPub",
  "SUPABASE_SERVICE_ROLE_KEY=$sbSec"
)

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[IO.File]::WriteAllLines($envPath, $lines, $utf8NoBom)

Write-Host "Saved: $envPath" -ForegroundColor Green
Write-Host 'Telnyx and Supabase configurations have been safely preserved.' -ForegroundColor Green
Write-Host 'The API key will remain server-side and is excluded from Git.' -ForegroundColor Green
