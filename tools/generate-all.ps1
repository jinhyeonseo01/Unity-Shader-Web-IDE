param(
  [Parameter(Mandatory = $false)]
  [string]$UnityProjectRoot = "."
)

$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Split-Path -Parent $scriptDir
$pkgResolveLib = Join-Path $scriptDir "_lib/UnityPackageResolve.ps1"
$pipelineCfgLib = Join-Path $scriptDir "_lib/GeneratedPipelineConfig.ps1"
if (Test-Path $pkgResolveLib) { . $pkgResolveLib }
if (Test-Path $pipelineCfgLib) { . $pipelineCfgLib }

function Ensure-Dir([string]$path) {
  if (-not (Test-Path $path)) { New-Item -ItemType Directory -Path $path | Out-Null }
}

function Write-ShaderReferenceGraphPage {
  param(
    [Parameter(Mandatory = $true)]
    [string]$GeneratedRoot,
    [Parameter(Mandatory = $true)]
    [string]$VersionDir,
    [Parameter(Mandatory = $true)]
    [string]$DateLabel
  )

  $graphDir = Join-Path $GeneratedRoot "graph-view"
  Ensure-Dir $graphDir
  $graphPath = Join-Path $graphDir "index.md"

  $md = @()
  $md += "---"
  $md += 'title: "Shader Reference Graph Viewer"'
  $md += ('description: "Unity {0} include 기반 셰이더 참조 그래프 뷰."' -f $VersionDir)
  $md += "---"
  $md += ""
  $md += "# Shader Reference Graph Viewer"
  $md += ""
  $md += "## Graph Viewer"
  $md += ""
  $md += '<div data-shader-refgraph-root data-viewer-version="' + $VersionDir + '" class="shader-refgraph-root"></div>'
  $md += ""
  $md += "> 조작: 휠 스크롤로 확대/축소, 휠 클릭 드래그 또는 좌클릭 드래그(빈 영역)로 화면 이동, 우클릭으로 포커스 취소, 휠 클릭으로 시뮬레이션 정지, 노드 클릭으로 포커스."
  $md += ""
  $md += "> include 관계만을 사용해 하향/역방향 참조를 탐색합니다."
  $md += ""
  $md += ('- 생성일: {0}' -f $DateLabel)
  $md += ('- 기본 대상 버전: `{0}`' -f $VersionDir)
  $md += ('- Code Viewer Index: [../{0}/code/index.md](../{0}/code/index.md)' -f $VersionDir)

  $md | Set-Content -Path $graphPath -Encoding UTF8
  return $graphPath
}

if (-not (Get-Command Resolve-EmbeddedOrCachePackagePath -ErrorAction SilentlyContinue)) {
  throw "Missing tools/_lib/UnityPackageResolve.ps1 (Resolve-EmbeddedOrCachePackagePath)."
}
if (-not (Get-Command Get-GeneratedPipelineConfig -ErrorAction SilentlyContinue)) {
  throw "Missing tools/_lib/GeneratedPipelineConfig.ps1 (Get-GeneratedPipelineConfig)."
}
if (-not (Get-Command Resolve-GeneratedPipelineContext -ErrorAction SilentlyContinue)) {
  throw "Missing tools/_lib/GeneratedPipelineConfig.ps1 (Resolve-GeneratedPipelineContext)."
}
if (-not (Get-Command Get-GeneratedPipelinePackage -ErrorAction SilentlyContinue)) {
  throw "Missing tools/_lib/GeneratedPipelineConfig.ps1 (Get-GeneratedPipelinePackage)."
}

$pipelineConfig = Get-GeneratedPipelineConfig -RepoRoot $repoRoot
$pipelineContext = Resolve-GeneratedPipelineContext -ProjectRoot $UnityProjectRoot -RepoRoot $repoRoot -Config $pipelineConfig
$projectRoot = $pipelineContext.projectRoot

$urpPackage = Get-GeneratedPipelinePackage -Packages $pipelineContext.packages -Scope "URP"
if (-not $urpPackage -or -not $urpPackage.root) { throw "URP package not found under: $projectRoot" }
$corePackage = Get-GeneratedPipelinePackage -Packages $pipelineContext.packages -Scope "CORE"
if (-not $corePackage -or -not $corePackage.root) { throw "SRP Core package not found under: $projectRoot" }

$urpVersion = $urpPackage.version
$coreVersion = $corePackage.version
$urpDirName = $pipelineContext.versionDirName

$generatedRoot = Join-Path $repoRoot ($pipelineConfig.generatedRoot -replace '/', [System.IO.Path]::DirectorySeparatorChar)
Ensure-Dir $generatedRoot

$versionRoot = Join-Path $generatedRoot $urpDirName
$symbolsDir = Join-Path $versionRoot "symbols"
$xrefDir = Join-Path $versionRoot "xref"
$codeDir = Join-Path $versionRoot "code"
$publicGeneratedRoot = Join-Path $repoRoot ($pipelineConfig.publicGeneratedRoot -replace '/', [System.IO.Path]::DirectorySeparatorChar)
$viewerDir = Join-Path $publicGeneratedRoot (Join-Path $urpDirName "viewer")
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
$graphViewDocPath = Write-ShaderReferenceGraphPage -GeneratedRoot $generatedRoot -VersionDir $urpDirName -DateLabel $now
$readmePath = Join-Path $generatedRoot "README.md"
$generatedRootLabel = $pipelineConfig.generatedRoot
$publicGeneratedRootLabel = $pipelineConfig.publicGeneratedRoot
$md = @()
$md += "---"
$md += 'title: "Generated"'
$md += 'description: "tools/ 스크립트로 생성한 URP include 맵/심볼 인덱스/xref 모음."'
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
$md += ('- 출력 폴더: `{0}/{1}/`' -f $generatedRootLabel, $urpDirName)
$md += ""
$md += "## 생성 커맨드"
$md += ""
$md += ('- 파이프라인 설정: `{0}`' -f "tools/generated-pipeline.config.json")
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
$md += ('- `{0}/urp-lit-map.md` (stable path)' -f $generatedRootLabel)
$md += ('- `{0}/{1}/urp-lit-map.md`' -f $generatedRootLabel, $urpDirName)
$md += ('- `{0}/{1}/symbols/functions.md`' -f $generatedRootLabel, $urpDirName)
$md += ('- `{0}/{1}/symbols/structs.md`' -f $generatedRootLabel, $urpDirName)
$md += ('- `{0}/{1}/symbols/macros.md`' -f $generatedRootLabel, $urpDirName)
$md += ('- `{0}/{1}/symbols/includes.md`' -f $generatedRootLabel, $urpDirName)
$md += ('- `{0}/{1}/symbols/files.md`' -f $generatedRootLabel, $urpDirName)
$md += ('- `{0}/{1}/symbols/shader-files.md`' -f $generatedRootLabel, $urpDirName)
$md += ('- `{0}/{1}/symbols/compute-files.md`' -f $generatedRootLabel, $urpDirName)
$md += ('- `{0}/{1}/xref/lit-key-symbols.md`' -f $generatedRootLabel, $urpDirName)
$md += ('- `{0}/{1}/code/index.md`' -f $generatedRootLabel, $urpDirName)
$md += ('- `{0}/graph-view/index.md`' -f $generatedRootLabel)
$md += ('- `{0}/{1}/viewer/manifest.json`' -f $publicGeneratedRootLabel, $urpDirName)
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
Write-Host " - $graphViewDocPath"
Write-Host " - $viewerDir"

