param(
  [Parameter(Mandatory = $false)]
  [string]$UnityProjectRoot = "."
)

$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Split-Path -Parent $scriptDir
$pkgResolveLib = Join-Path $scriptDir "_lib/UnityPackageResolve.ps1"
if (Test-Path $pkgResolveLib) { . $pkgResolveLib }

function Read-PackageJsonVersion([string]$packageRoot) {
  $pkgJson = Join-Path $packageRoot "package.json"
  if (-not (Test-Path $pkgJson)) { return $null }
  try {
    $json = Get-Content -Path $pkgJson -Raw -Encoding UTF8 | ConvertFrom-Json
    return $json.version
  }
  catch {
    return $null
  }
}

function Ensure-Dir([string]$path) {
  if (-not (Test-Path $path)) { New-Item -ItemType Directory -Path $path | Out-Null }
}

if (-not (Get-Command Resolve-EmbeddedOrCachePackagePath -ErrorAction SilentlyContinue)) {
  throw "Missing tools/_lib/UnityPackageResolve.ps1 (Resolve-EmbeddedOrCachePackagePath)."
}

$projectRoot = (Resolve-Path $UnityProjectRoot).Path
$urpRoot = Resolve-EmbeddedOrCachePackagePath -ProjectRoot $projectRoot -PackageName "com.unity.render-pipelines.universal"
if (-not $urpRoot) { throw "URP package not found under: $projectRoot" }

$coreRoot = Resolve-EmbeddedOrCachePackagePath -ProjectRoot $projectRoot -PackageName "com.unity.render-pipelines.core"
if (-not $coreRoot) { throw "SRP Core package not found under: $projectRoot" }

$urpVersion = Read-PackageJsonVersion $urpRoot
$coreVersion = Read-PackageJsonVersion $coreRoot
$urpDirName = if ($urpVersion) { "urp-$urpVersion" } else { "urp-unknown" }

$generatedRoot = Join-Path $repoRoot "book/generated"
Ensure-Dir $generatedRoot

$versionRoot = Join-Path $generatedRoot $urpDirName
$symbolsDir = Join-Path $versionRoot "symbols"
$xrefDir = Join-Path $versionRoot "xref"
$codeDir = Join-Path $versionRoot "code"
$viewerDir = Join-Path $repoRoot (Join-Path "book/public/generated" (Join-Path $urpDirName "viewer"))
Ensure-Dir $versionRoot
Ensure-Dir $symbolsDir
Ensure-Dir $xrefDir
Ensure-Dir $codeDir

$litMapStable = Join-Path $generatedRoot "urp-lit-map.md"
$litMapVersioned = Join-Path $versionRoot "urp-lit-map.md"

& (Join-Path $scriptDir "generate-urp-hlsl-code-pages.ps1") -UnityProjectRoot $projectRoot -OutputDir $codeDir
& (Join-Path $scriptDir "generate-urp-lit-map.ps1") -UnityProjectRoot $projectRoot -OutputPath $litMapStable
& (Join-Path $scriptDir "generate-urp-lit-map.ps1") -UnityProjectRoot $projectRoot -OutputPath $litMapVersioned

& (Join-Path $scriptDir "generate-urp-hlsl-symbol-index.ps1") -UnityProjectRoot $projectRoot -OutputDir $symbolsDir
& (Join-Path $scriptDir "generate-urp-hlsl-xref.ps1") -UnityProjectRoot $projectRoot -OutputPath (Join-Path $xrefDir "lit-key-symbols.md")
& node (Join-Path $scriptDir "generate-shader-viewer-index.mjs")

$now = Get-Date -Format "yyyy-MM-dd"
$readmePath = Join-Path $generatedRoot "README.md"
$md = @()
$md += "---"
$md += 'title: "Generated"'
$md += 'description: "tools/ 스크립트로 생성되는 자동 추출 결과(URP include 맵/심볼 인덱스/xref 등)를 보관하는 폴더"'
$md += "---"
$md += ""
$md += "# Generated"
$md += ""
$md += "이 폴더는 **자동 생성 산출물**을 저장하기 위한 공간입니다."
$md += ""
$md += "## 최신 생성 정보"
$md += ""
$md += "- 생성일: $now"
$md += ('- Unity 프로젝트 루트(이번 생성): "{0}"' -f $projectRoot)
$md += ('- URP 버전: "{0}"' -f $urpVersion)
$md += ('- Core 버전: "{0}"' -f $coreVersion)
$md += ('- 출력 폴더: `book/generated/{0}/`' -f $urpDirName)
$md += ""
$md += "## 생성 커맨드"
$md += ""
$md += '```powershell'
$md += 'powershell -ExecutionPolicy Bypass -File tools/generate-all.ps1 -UnityProjectRoot "<YOUR_UNITY_PROJECT_ROOT>"'
$md += '```'
$md += ""
$md += "이번 생성에 사용한 커맨드:"
$md += ""
$md += '```powershell'
$md += ('powershell -ExecutionPolicy Bypass -File tools/generate-all.ps1 -UnityProjectRoot "{0}"' -f $projectRoot)
$md += '```'
$md += ""
$md += "## 주요 산출물"
$md += ""
$md += '- `book/generated/urp-lit-map.md` (stable path)'
$md += ('- `book/generated/{0}/urp-lit-map.md`' -f $urpDirName)
$md += ('- `book/generated/{0}/symbols/functions.md`' -f $urpDirName)
$md += ('- `book/generated/{0}/symbols/structs.md`' -f $urpDirName)
$md += ('- `book/generated/{0}/symbols/macros.md`' -f $urpDirName)
$md += ('- `book/generated/{0}/symbols/includes.md`' -f $urpDirName)
$md += ('- `book/generated/{0}/symbols/files.md`' -f $urpDirName)
$md += ('- `book/generated/{0}/xref/lit-key-symbols.md`' -f $urpDirName)
$md += ('- `book/generated/{0}/code/index.md`' -f $urpDirName)
$md += ('- `book/public/generated/{0}/viewer/manifest.json`' -f $urpDirName)
$md += ""
$md += "## 빠른 Shader Viewer"
$md += ""
$md += "기본 `.shader` 파일 바로가기:"
$md += ""
$md += ('- [`Lit.shader`](./{0}/code/URP/Shaders/Lit.shader)' -f $urpDirName)
$md += ('- [`Unlit.shader`](./{0}/code/URP/Shaders/Unlit.shader)' -f $urpDirName)
$md += ('- [`ComplexLit.shader`](./{0}/code/URP/Shaders/ComplexLit.shader)' -f $urpDirName)
$md += ('- [`SimpleLit.shader`](./{0}/code/URP/Shaders/SimpleLit.shader)' -f $urpDirName)
$md += ('- [`BakedLit.shader`](./{0}/code/URP/Shaders/BakedLit.shader)' -f $urpDirName)
$md += ""
$md += "## 운영 원칙"
$md += ""
$md += '- URP 패키지 버전이 바뀌면(특히 `com.unity.render-pipelines.universal`), 다시 생성해 최신 상태로 유지하세요.'
$md += "- 생성물은 **시그니처/필드/정의 위치/참조** 중심이며, 최종 판단은 로컬 패키지 소스를 기준으로 하세요."
$md += "- 코드 브라우저(`code/`)는 URP/Core HLSL·Shader를 정적 페이지로 내장해 사이트에서 직접 열람/하이라이트/상호참조 이동을 지원합니다."

$md | Set-Content -Path $readmePath -Encoding UTF8

Write-Host "Done."
Write-Host " - $litMapStable"
Write-Host " - $litMapVersioned"
Write-Host " - $symbolsDir"
Write-Host " - $xrefDir"
Write-Host " - $codeDir"
Write-Host " - $viewerDir"

