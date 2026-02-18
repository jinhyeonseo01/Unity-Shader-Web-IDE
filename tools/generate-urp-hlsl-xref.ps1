param(
  [Parameter(Mandatory = $false)]
  [string]$UnityProjectRoot = ".",

  [Parameter(Mandatory = $false)]
  [string[]]$Symbols = @(
    "TransformObjectToHClip",
    "GetVertexPositionInputs",
    "GetVertexNormalInputs",
    "LitPassVertex",
    "LitPassFragment",
    "InitializeInputData",
    "InitializeStandardLitSurfaceData",
    "UniversalFragmentPBR",
    "GetMainLight",
    "GetAdditionalLight",
    "GetAdditionalLightsCount",
    "USE_CLUSTER_LIGHT_LOOP",
    "LIGHT_LOOP_BEGIN",
    "LIGHT_LOOP_END",
    "_CLUSTER_LIGHT_LOOP"
  ),

  [Parameter(Mandatory = $false)]
  [int]$MaxRefsPerSymbol = 30,

  [Parameter(Mandatory = $false)]
  [string]$OutputPath = ""
)

$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Split-Path -Parent $scriptDir
$pkgResolveLib = Join-Path $scriptDir "_lib/UnityPackageResolve.ps1"
$codeNavLib = Join-Path $scriptDir "_lib/GeneratedCodeNav.ps1"
if (Test-Path $pkgResolveLib) { . $pkgResolveLib }
if (Test-Path $codeNavLib) { . $codeNavLib }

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

function Get-TextSearchTool {
  $rg = Get-Command rg -ErrorAction SilentlyContinue
  if ($rg) { return "rg" }
  return "select-string"
}

function Find-LinesRg([string]$pattern, [string[]]$roots, [int]$max = 200) {
  $args = @("-n", "--no-heading", $pattern) + $roots
  $raw = & rg @args 2>$null
  if (-not $raw) { return @() }
  return @($raw | Select-Object -First $max)
}

function Find-LinesSelectString([string]$pattern, [string[]]$roots, [int]$max = 200) {
  $files = Get-ChildItem -Path $roots -Recurse -File -ErrorAction SilentlyContinue
  $hits = $files | Select-String -Pattern $pattern -AllMatches -Encoding UTF8 -ErrorAction SilentlyContinue
  if (-not $hits) { return @() }
  return @($hits | Select-Object -First $max | ForEach-Object { "$($_.Path):$($_.LineNumber):$($_.Line.Trim())" })
}

function Find-Lines([string]$pattern, [string[]]$roots, [int]$max = 200) {
  $tool = Get-TextSearchTool
  if ($tool -eq "rg") { return Find-LinesRg -pattern $pattern -roots $roots -max $max }
  return Find-LinesSelectString -pattern $pattern -roots $roots -max $max
}

function Parse-RgLine([string]$line) {
  $m = [regex]::Match($line, '^(?<file>.*?):(?<line>\d+):(?<text>.*)$')
  if (-not $m.Success) { return $null }
  return [pscustomobject]@{
    File = $m.Groups["file"].Value
    Line = [int]$m.Groups["line"].Value
    Text = $m.Groups["text"].Value.Trim()
  }
}

function Get-CodeFileLink([string]$aliasPath, [string]$fromFile, [string]$versionRoot) {
  $codeAbs = Convert-AliasToCodeDocAbsolutePath -AliasPath $aliasPath -VersionRoot $versionRoot
  return Get-RelativePathForMarkdownLink -FromFile $fromFile -ToFile $codeAbs
}

function Guess-DefKind([string]$text) {
  if ($text -match '^\s*#\s*define\b') { return "mc" }
  if ($text -match '^\s*struct\b') { return "st" }
  return "fn"
}

$projectRoot = (Resolve-Path $UnityProjectRoot).Path
if (-not (Get-Command Resolve-EmbeddedOrCachePackagePath -ErrorAction SilentlyContinue)) {
  throw "Missing tools/_lib/UnityPackageResolve.ps1 (Resolve-EmbeddedOrCachePackagePath)."
}
if (-not (Get-Command Convert-AliasToCodeDocAbsolutePath -ErrorAction SilentlyContinue)) {
  throw "Missing tools/_lib/GeneratedCodeNav.ps1 (code-doc link helpers)."
}

$urpRoot = Resolve-EmbeddedOrCachePackagePath -ProjectRoot $projectRoot -PackageName "com.unity.render-pipelines.universal"
if (-not $urpRoot) { throw "URP package not found under: $projectRoot" }

$coreRoot = Resolve-EmbeddedOrCachePackagePath -ProjectRoot $projectRoot -PackageName "com.unity.render-pipelines.core"
if (-not $coreRoot) { throw "SRP Core package not found under: $projectRoot" }

$urpVersion = Read-PackageJsonVersion $urpRoot
$coreVersion = Read-PackageJsonVersion $coreRoot
$urpDirName = if ($urpVersion) { "urp-$urpVersion" } else { "urp-unknown" }
$versionRoot = Join-Path $repoRoot (Join-Path "book/generated" $urpDirName)

$outPath = $OutputPath
if (-not $outPath -or $outPath.Trim() -eq "") {
  $outPath = Join-Path $versionRoot (Join-Path "xref" "lit-key-symbols.md")
}

$outDir = Split-Path -Parent $outPath
if ($outDir -and -not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir | Out-Null }

$roots = @(
  (Join-Path $urpRoot "ShaderLibrary"),
  (Join-Path $urpRoot "Shaders"),
  (Join-Path $coreRoot "ShaderLibrary")
)

$now = Get-Date -Format "yyyy-MM-dd"
$md = @()
$md += '---'
$md += 'title: "(Generated) URP HLSL Xref: Lit key symbols"'
$md += ('description: "{0} 기반으로 Lit 학습 핵심 심볼의 정의 위치/대표 참조를 자동 추출"' -f $urpDirName)
$md += '---'
$md += ''
$md += '# (Generated) URP HLSL Xref: Lit key symbols'
$md += ''
$md += ('- 생성일: {0}' -f $now)
$md += ('- URP 버전: "{0}"' -f $urpVersion)
$md += ('- Core 버전: "{0}"' -f $coreVersion)
$md += ('- URP 소스: `{0}`' -f (Convert-SourcePathToAlias -Path $urpRoot -UrpRoot $urpRoot -CoreRoot $coreRoot))
$md += ('- Core 소스: `{0}`' -f (Convert-SourcePathToAlias -Path $coreRoot -UrpRoot $urpRoot -CoreRoot $coreRoot))
$md += ('- Code Browser: [code/index.md]({0})' -f (Get-RelativePathForMarkdownLink -FromFile $outPath -ToFile (Join-Path $versionRoot "code/index.md")))
$md += ''

foreach ($symbol in $Symbols) {
  $escaped = [regex]::Escape($symbol)
  $md += ('## `{0}`' -f $symbol)
  $md += ''

  $defPatterns = @(
    "^\s*#\s*define\s+$escaped\b",
    "^\s*struct\s+$escaped\b",
    "^\s*(?:inline\s+)?(?:static\s+)?[A-Za-z_][\w<>\s\*&]*\b$escaped\b\s*\("
  )

  $defs = @()
  foreach ($p in $defPatterns) {
    $defs += Find-Lines -pattern $p -roots $roots -max 50
  }

  $defRows = @()
  foreach ($d in ($defs | Select-Object -Unique)) {
    $parsed = Parse-RgLine $d
    if (-not $parsed) { continue }
    if ($parsed.Text -match '^\s*(return|if|for|while|switch|case|break|continue)\b') { continue }
    $fileAlias = Convert-SourcePathToAlias -Path $parsed.File -UrpRoot $urpRoot -CoreRoot $coreRoot
    $defRows += [pscustomobject]@{ File = $fileAlias; Line = $parsed.Line; Text = $parsed.Text }
  }

  if ($defRows.Count -gt 0) {
    $md += '**Definitions**'
    foreach ($r in ($defRows | Sort-Object File, Line | Select-Object -First 10)) {
      $kind = Guess-DefKind -text $r.Text
      $fileLink = Get-CodeFileLink -aliasPath $r.File -fromFile $outPath -versionRoot $versionRoot
      $anchor = New-SymbolAnchorId -Kind $kind -Name $symbol -Line $r.Line
      $jump = ('{0}#{1}' -f $fileLink, $anchor)
      $md += ('- [`{0}:{1}`]({2}) — `{3}`' -f $r.File, $r.Line, $jump, $r.Text)
    }
    $md += ''
  }
  else {
    $md += '**Definitions**'
    $md += '- (not found)'
    $md += ''
  }

  $refLines = Find-Lines -pattern "\b$escaped\b" -roots $roots -max ($MaxRefsPerSymbol + 200)
  $refs = @()
  foreach ($l in $refLines) {
    $parsed = Parse-RgLine $l
    if (-not $parsed) { continue }
    $text = $parsed.Text
    if ($text -match "^\s*#\s*define\s+$escaped\b") { continue }
    if ($text -match "^\s*struct\s+$escaped\b") { continue }
    if (($text -match "^\s*(?:inline\s+)?(?:static\s+)?[A-Za-z_][\w<>\s\*&]*\b$escaped\b\s*\(") -and -not ($text -match '^\s*(return|if|for|while|switch|case|break|continue)\b')) { continue }

    $fileAlias = Convert-SourcePathToAlias -Path $parsed.File -UrpRoot $urpRoot -CoreRoot $coreRoot
    $refs += [pscustomobject]@{ File = $fileAlias; Line = $parsed.Line; Text = $text }
    if ($refs.Count -ge $MaxRefsPerSymbol) { break }
  }

  $md += ('**References (top {0})**' -f $MaxRefsPerSymbol)
  if ($refs.Count -eq 0) {
    $md += '- (no refs)'
  }
  else {
    foreach ($r in ($refs | Sort-Object File, Line)) {
      $fileLink = Get-CodeFileLink -aliasPath $r.File -fromFile $outPath -versionRoot $versionRoot
      $jump = ('{0}#code' -f $fileLink)
      $md += ('- [`{0}:{1}`]({2}) — `{3}`' -f $r.File, $r.Line, $jump, $r.Text)
    }
  }
  $md += ''
}

$md += "> NOTE: 자동 생성 파일입니다. 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요."
$md | Set-Content -Path $outPath -Encoding UTF8

Write-Host "Wrote: $outPath"

