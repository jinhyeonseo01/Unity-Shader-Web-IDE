param(
  [Parameter(Mandatory = $false)]
  [string]$UnityProjectRoot = ".",

  [Parameter(Mandatory = $false)]
  [string]$OutputPath = "book/generated/urp-lit-map.md"
)

$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Split-Path -Parent $scriptDir
$pkgResolveLib = Join-Path $scriptDir "_lib/UnityPackageResolve.ps1"
$codeNavLib = Join-Path $scriptDir "_lib/GeneratedCodeNav.ps1"
if (Test-Path $pkgResolveLib) { . $pkgResolveLib }
if (Test-Path $codeNavLib) { . $codeNavLib }

function Resolve-UrpPackagePath([string]$root) {
  if (Get-Command Resolve-EmbeddedOrCachePackagePath -ErrorAction SilentlyContinue) {
    return Resolve-EmbeddedOrCachePackagePath -ProjectRoot $root -PackageName "com.unity.render-pipelines.universal"
  }

  $direct = Join-Path $root "Packages/com.unity.render-pipelines.universal"
  if (Test-Path $direct) { return (Resolve-Path $direct).Path }

  $cacheRoot = Join-Path $root "Library/PackageCache"
  if (-not (Test-Path $cacheRoot)) { return $null }

  $candidates = Get-ChildItem -Path $cacheRoot -Directory -Filter "com.unity.render-pipelines.universal@*" -ErrorAction SilentlyContinue
  if (-not $candidates -or $candidates.Count -eq 0) { return $null }

  $best = $candidates | Sort-Object Name -Descending | Select-Object -First 1
  return $best.FullName
}

function Resolve-CorePackagePath([string]$root) {
  if (Get-Command Resolve-EmbeddedOrCachePackagePath -ErrorAction SilentlyContinue) {
    return Resolve-EmbeddedOrCachePackagePath -ProjectRoot $root -PackageName "com.unity.render-pipelines.core"
  }

  $direct = Join-Path $root "Packages/com.unity.render-pipelines.core"
  if (Test-Path $direct) { return (Resolve-Path $direct).Path }

  $cacheRoot = Join-Path $root "Library/PackageCache"
  if (-not (Test-Path $cacheRoot)) { return $null }

  $candidates = Get-ChildItem -Path $cacheRoot -Directory -Filter "com.unity.render-pipelines.core@*" -ErrorAction SilentlyContinue
  if (-not $candidates -or $candidates.Count -eq 0) { return $null }

  $best = $candidates | Sort-Object Name -Descending | Select-Object -First 1
  return $best.FullName
}

function Read-PackageJsonVersion([string]$packageRoot) {
  if ([string]::IsNullOrWhiteSpace($packageRoot)) { return $null }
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

function Extract-Includes([string[]]$lines) {
  $includes = New-Object System.Collections.Generic.HashSet[string]
  foreach ($line in $lines) {
    $m = [regex]::Match($line, '^\s*#\s*include(?:_with_pragmas)?\s+"([^"]+)"')
    if ($m.Success) { [void]$includes.Add($m.Groups[1].Value) }
  }
  return $includes
}

function Extract-Passes([string[]]$lines) {
  $passes = @()
  $inPass = $false
  $inHlsl = $false
  $passBraceDepth = 0
  $passStarted = $false
  $passName = $null
  $lightMode = $null
  $passLines = @()

  foreach ($line in $lines) {
    if (-not $inPass) {
      if ($line -match '^\s*Pass\b') {
        $inPass = $true
        $inHlsl = $false
        $passBraceDepth = 0
        $passStarted = $false
        $passName = $null
        $lightMode = $null
        $passLines = @($line)
        continue
      }
      continue
    }

    $passLines += $line

    if (-not $passName -and $line -match '^\s*Name\s+"([^"]+)"') { $passName = $Matches[1] }
    if (-not $lightMode -and $line -match '"LightMode"\s*=\s*"([^"]+)"') { $lightMode = $Matches[1] }

    if ($line -match '^\s*(HLSLPROGRAM|CGPROGRAM)\b') { $inHlsl = $true }
    elseif ($line -match '^\s*(ENDHLSL|ENDCG)\b') { $inHlsl = $false }

    if (-not $inHlsl) {
      $opens = ([regex]::Matches($line, '\{')).Count
      $closes = ([regex]::Matches($line, '\}')).Count
      $passBraceDepth += ($opens - $closes)
      if (-not $passStarted -and $opens -gt 0) { $passStarted = $true }

      if ($passStarted -and $passBraceDepth -le 0) {
        $passes += [pscustomobject]@{
          Name = $passName
          LightMode = $lightMode
          Includes = (Extract-Includes -lines $passLines) | Sort-Object
        }
        $inPass = $false
      }
    }
  }

  return $passes
}

function Find-Definition([string[]]$roots, [string]$symbol) {
  $patterns = @(
    "^\s*(?:inline\s+)?(?:static\s+)?(?!return\b|if\b|for\b|while\b|switch\b|case\b|break\b|continue\b)[A-Za-z_]\w*\s+$([regex]::Escape($symbol))\s*\(",
    "^\s*#\s*define\s+$([regex]::Escape($symbol))\b"
  )

  $files = @()
  foreach ($r in $roots) {
    if (-not $r) { continue }
    if (-not (Test-Path $r)) { continue }
    $files += Get-ChildItem -Path $r -Recurse -File -Include *.hlsl,*.cginc,*.shader -ErrorAction SilentlyContinue
  }
  foreach ($file in $files) {
    $hits = Select-String -Path $file.FullName -Pattern $patterns -AllMatches -Encoding UTF8 -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($hits) {
      return [pscustomobject]@{
        File = $hits.Path
        Line = $hits.LineNumber
        Text = $hits.Line.Trim()
      }
    }
  }

  return $null
}

function Guess-DefKind([string]$text) {
  if ($text -match '^\s*#\s*define\b') { return "mc" }
  if ($text -match '^\s*struct\b') { return "st" }
  return "fn"
}

function Get-CodeFileLink([string]$aliasPath, [string]$fromFile, [string]$versionRoot) {
  $codeAbs = Convert-AliasToCodeDocAbsolutePath -AliasPath $aliasPath -VersionRoot $versionRoot
  return Get-RelativePathForMarkdownLink -FromFile $fromFile -ToFile $codeAbs
}

function Convert-IncludeToAlias {
  param(
    [Parameter(Mandatory = $true)]
    [string]$IncludePath,
    [Parameter(Mandatory = $true)]
    [string]$IncludeContextFile,
    [Parameter(Mandatory = $false)]
    [string]$UrpRoot,
    [Parameter(Mandatory = $false)]
    [string]$CoreRoot
  )

  $normalized = ($IncludePath -replace '\\', '/').Trim()
  if (-not $normalized) { return $null }

  if ($normalized.StartsWith("<URP>/") -or $normalized.StartsWith("<CORE>/")) {
    return $normalized
  }

  $urpPkgPrefix = "Packages/com.unity.render-pipelines.universal/"
  if ($normalized.StartsWith($urpPkgPrefix)) {
    return "<URP>/$($normalized.Substring($urpPkgPrefix.Length))"
  }

  $corePkgPrefix = "Packages/com.unity.render-pipelines.core/"
  if ($normalized.StartsWith($corePkgPrefix)) {
    return "<CORE>/$($normalized.Substring($corePkgPrefix.Length))"
  }

  $candidateFiles = @()
  if ($IncludeContextFile) {
    $candidateFiles += Join-Path (Split-Path -Parent $IncludeContextFile) $normalized
  }
  if ($UrpRoot) {
    $candidateFiles += Join-Path $UrpRoot $normalized
  }
  if ($CoreRoot) {
    $candidateFiles += Join-Path $CoreRoot $normalized
  }

  foreach ($candidate in $candidateFiles) {
    if (Test-Path $candidate) {
      return Convert-SourcePathToAlias -Path ((Resolve-Path $candidate).Path) -UrpRoot $UrpRoot -CoreRoot $CoreRoot
    }
  }

  return $null
}

function Format-IncludeBullet {
  param(
    [Parameter(Mandatory = $true)]
    [string]$IncludePath,
    [Parameter(Mandatory = $true)]
    [string]$FromFile,
    [Parameter(Mandatory = $true)]
    [string]$VersionRoot,
    [Parameter(Mandatory = $true)]
    [string]$IncludeContextFile,
    [Parameter(Mandatory = $false)]
    [string]$UrpRoot,
    [Parameter(Mandatory = $false)]
    [string]$CoreRoot
  )

  $alias = Convert-IncludeToAlias -IncludePath $IncludePath -IncludeContextFile $IncludeContextFile -UrpRoot $UrpRoot -CoreRoot $CoreRoot
  if ($alias) {
    $codeAbs = Convert-AliasToCodeDocAbsolutePath -AliasPath $alias -VersionRoot $VersionRoot
    if (Test-Path $codeAbs) {
      $link = Get-RelativePathForMarkdownLink -FromFile $FromFile -ToFile $codeAbs
      return ('- [`{0}`]({1})' -f $IncludePath, $link)
    }
  }

  return ('- `{0}`' -f $IncludePath)
}

$root = (Resolve-Path $UnityProjectRoot).Path
$urpPath = Resolve-UrpPackagePath $root
if (-not $urpPath) {
  throw "URP package not found. Checked `Packages/com.unity.render-pipelines.universal` and `Library/PackageCache/com.unity.render-pipelines.universal@*` under: $root"
}
$corePath = Resolve-CorePackagePath $root
if (-not $corePath) {
  Write-Warning "SRP Core package not found. Continuing without CORE source scan."
}
if (-not (Get-Command Convert-AliasToCodeDocAbsolutePath -ErrorAction SilentlyContinue)) {
  throw "Missing tools/_lib/GeneratedCodeNav.ps1 (code-doc link helpers)."
}

$urpVersion = Read-PackageJsonVersion $urpPath
$coreVersion = Read-PackageJsonVersion $corePath
$urpDirName = if ($urpVersion) { "urp-$urpVersion" } else { "urp-unknown" }
$versionRoot = Join-Path $repoRoot (Join-Path "book/generated" $urpDirName)

$litShaderPath = Join-Path $urpPath "Shaders/Lit.shader"
if (-not (Test-Path $litShaderPath)) {
  throw "Lit.shader not found at: $litShaderPath"
}

$lines = Get-Content -Path $litShaderPath -Encoding UTF8
$globalIncludes = Extract-Includes $lines | Sort-Object
$passes = Extract-Passes $lines

$symbols = @(
  "LitPassVertex",
  "LitPassFragment",
  "InitializeInputData",
  "InitializeStandardLitSurfaceData",
  "UniversalFragmentPBR",
  "GetMainLight",
  "GetAdditionalLight",
  "GetAdditionalLightsCount",
  "TransformObjectToHClip"
)

$searchRoots = @(
  (Join-Path $urpPath "ShaderLibrary"),
  (Join-Path $urpPath "Shaders")
)
if ($corePath) {
  $searchRoots += (Join-Path $corePath "ShaderLibrary")
}

$defs = @()
foreach ($s in $symbols) {
  $d = Find-Definition -roots $searchRoots -symbol $s
  $defs += [pscustomobject]@{
    Symbol = $s
    File = if ($d) { Convert-SourcePathToAlias -Path $d.File -UrpRoot $urpPath -CoreRoot $corePath } else { $null }
    Line = if ($d) { $d.Line } else { $null }
    Snippet = if ($d) { $d.Text } else { $null }
  }
}

$outDir = Split-Path $OutputPath
if ($outDir -and -not (Test-Path $outDir)) {
  New-Item -ItemType Directory -Path $outDir | Out-Null
}

$now = Get-Date -Format "yyyy-MM-dd"
$urpId = Split-Path $urpPath -Leaf

$md = @()
$md += '---'
$md += 'title: "(Generated) URP Lit Map"'
$md += ('description: "{0} 기반으로 Lit.shader의 Pass/LightMode/#include 및 주요 함수 정의 위치를 자동 추출한 문서"' -f $urpId)
$md += '---'
$md += ''
$md += '# (Generated) URP Lit Map'
$md += ''
$md += ('- 생성일: {0}' -f $now)
$md += '- URP 경로: `<URP>`'
$md += '- Core 경로: `<CORE>`'
$md += '- Lit.shader: `<URP>/Shaders/Lit.shader`'
$md += ('- Code Browser: [code/index.md]({0})' -f (Get-RelativePathForMarkdownLink -FromFile $OutputPath -ToFile (Join-Path $versionRoot "code/index.md")))
$md += ''
$md += '## All includes (unique scan)'
$md += ''
foreach ($inc in $globalIncludes) {
  $md += Format-IncludeBullet -IncludePath $inc -FromFile $OutputPath -VersionRoot $versionRoot -IncludeContextFile $litShaderPath -UrpRoot $urpPath -CoreRoot $corePath
}
$md += ''
$md += '## Passes (LightMode)'
$md += ''
$md += '| Name | LightMode | Includes count |'
$md += '|---|---|---:|'
foreach ($p in $passes) {
  $md += ('| {0} | {1} | {2} |' -f $p.Name, $p.LightMode, $p.Includes.Count)
}
$md += ''
foreach ($p in $passes) {
  $md += ('### Pass: {0} ({1})' -f $p.Name, $p.LightMode)
  $md += ''
  foreach ($inc in $p.Includes) {
    $md += Format-IncludeBullet -IncludePath $inc -FromFile $OutputPath -VersionRoot $versionRoot -IncludeContextFile $litShaderPath -UrpRoot $urpPath -CoreRoot $corePath
  }
  $md += ''
}
$md += '## Key symbol definition map'
$md += ''
$md += '| Symbol | File | Line |'
$md += '|---|---|---:|'
foreach ($d in $defs) {
  if ($d.File) {
    $fileLink = Get-CodeFileLink -aliasPath $d.File -fromFile $OutputPath -versionRoot $versionRoot
    $kind = Guess-DefKind -text $d.Snippet
    $anchor = New-SymbolAnchorId -Kind $kind -Name $d.Symbol -Line $d.Line
    $jump = ('{0}#{1}' -f $fileLink, $anchor)
    $line = if ($d.Line) { $d.Line } else { "" }
    $md += ('| [`{0}`]({1}) | [`{2}`]({3}) | {4} |' -f $d.Symbol, $jump, $d.File, $fileLink, $line)
  }
  else {
    $md += ('| `{0}` |  |  |' -f $d.Symbol)
  }
}
$md += ""
$md += "> NOTE: 이 파일은 자동 생성 결과입니다. 책의 설명(16장)과 함께 보되, 최종 판단은 URP 소스를 기준으로 하세요."

$md | Set-Content -Path $OutputPath -Encoding UTF8
Write-Host "Wrote: $OutputPath"

