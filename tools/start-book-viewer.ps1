param(
    [int]$Port = 8088,
    [switch]$NoOpen
)

$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Resolve-Path (Join-Path $scriptDir "..")
$manifestScript = Join-Path $scriptDir "generate-book-manifest.ps1"

if (-not (Test-Path $manifestScript)) {
    throw "Manifest 생성 스크립트를 찾을 수 없습니다: $manifestScript"
}

& $manifestScript

$url = "http://127.0.0.1:$Port/web/book-viewer/"
Write-Host "Book Viewer URL: $url"
Write-Host "서버를 종료하려면 Ctrl + C"

if (-not $NoOpen) {
    Start-Process $url | Out-Null
}

Push-Location $repoRoot
try {
    python -m http.server $Port --bind 127.0.0.1
}
finally {
    Pop-Location
}
