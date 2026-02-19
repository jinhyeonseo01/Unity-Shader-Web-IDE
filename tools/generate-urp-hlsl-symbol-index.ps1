param(
  [Parameter(Mandatory = $false)]
  [string]$UnityProjectRoot = ".",

  [Parameter(Mandatory = $false)]
  [string]$OutputDir = ""
)

$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Split-Path -Parent $scriptDir
$pkgResolveLib = Join-Path $scriptDir "_lib/UnityPackageResolve.ps1"
$pipelineCfgLib = Join-Path $scriptDir "_lib/GeneratedPipelineConfig.ps1"
$codeNavLib = Join-Path $scriptDir "_lib/GeneratedCodeNav.ps1"
if (Test-Path $pkgResolveLib) { . $pkgResolveLib }
if (Test-Path $pipelineCfgLib) { . $pipelineCfgLib }
if (Test-Path $codeNavLib) { . $codeNavLib }

function Collapse-Whitespace([string]$s) {
  return ([regex]::Replace($s, '\s+', ' ')).Trim()
}

function Strip-LineComment([string]$line) {
  $idx = $line.IndexOf("//")
  if ($idx -ge 0) { return $line.Substring(0, $idx) }
  return $line
}

function Get-HlslFiles([string[]]$roots) {
  $exts = @(".hlsl", ".hlsli", ".cginc", ".shader", ".compute")
  $files = @()
  foreach ($r in $roots) {
    if (-not (Test-Path $r)) { continue }
    $files += Get-ChildItem -Path $r -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $exts -contains $_.Extension.ToLowerInvariant() }
  }
  return $files
}

function Get-ParseLineMask([string[]]$lines, [string]$extension) {
  $mask = New-Object 'bool[]' $lines.Count

  if ($extension -ne ".shader") {
    for ($i = 0; $i -lt $lines.Count; $i++) {
      $mask[$i] = $true
    }
    return $mask
  }

  $inEmbeddedCode = $false
  for ($i = 0; $i -lt $lines.Count; $i++) {
    $token = (Strip-LineComment $lines[$i]).Trim().ToUpperInvariant()

    if (
      $token -eq "HLSLPROGRAM" -or
      $token -eq "CGPROGRAM" -or
      $token -eq "HLSLINCLUDE" -or
      $token -eq "CGINCLUDE"
    ) {
      $inEmbeddedCode = $true
      $mask[$i] = $true
      continue
    }

    if ($token -eq "ENDHLSL" -or $token -eq "ENDCG") {
      $mask[$i] = $true
      $inEmbeddedCode = $false
      continue
    }

    $mask[$i] = $inEmbeddedCode
  }

  return $mask
}

function TryParse-FunctionDefinitionAt([string[]]$lines, [int]$startIndex) {
  $line = $lines[$startIndex]
  $trim = $line.Trim()
  if ($trim -eq "" -or $trim -match '^(#|//)') { return $null }
  if ($trim -match '^(if|for|while|switch|case|return|catch|foreach)\b') { return $null }

  $parenPos = $line.IndexOf("(")
  if ($parenPos -lt 0) { return $null }

  $left = $line.Substring(0, $parenPos).Trim()
  if ($left -eq "") { return $null }
  if ($left -match '[=\.]') { return $null }

  $tokens = @($left -split '\s+' | Where-Object { $_ -ne "" })
  if ($tokens.Count -lt 2) { return $null }

  $name = $tokens[$tokens.Count - 1]
  if ($name -match '[^A-Za-z0-9_]') { return $null }

  $retTokens = @($tokens[0..($tokens.Count - 2)])
  $qualifiers = @(
    "inline",
    "static",
    "const",
    "UNITY_INLINE",
    "UNITY_FORCEINLINE",
    "UNITY_NOINLINE",
    "UNITY_FLATTEN",
    "UNITY_BRANCH"
  )
  while ($retTokens.Count -gt 1 -and ($qualifiers -contains $retTokens[0])) {
    $retTokens = @($retTokens[1..($retTokens.Count - 1)])
  }
  $returnType = Collapse-Whitespace ($retTokens -join " ")

  $sigLines = @()
  $parenDepth = 0
  $endIndex = $null

  for ($i = $startIndex; $i -lt $lines.Count; $i++) {
    $l = $lines[$i]
    $sigLines += $l
    $parenDepth += ([regex]::Matches($l, '\(')).Count
    $parenDepth -= ([regex]::Matches($l, '\)')).Count
    if ($parenDepth -le 0) { $endIndex = $i; break }
  }

  if ($endIndex -eq $null) { return $null }

  $tailLine = $lines[$endIndex]
  $closeIdx = $tailLine.LastIndexOf(")")
  $after = ""
  if ($closeIdx -ge 0) { $after = $tailLine.Substring($closeIdx + 1) }

  if (($after -match ';') -and -not ($after -match '\{')) {
    return $null
  }

  $hasOpenBrace = $false
  if ($after -match '\{') { $hasOpenBrace = $true }
  else {
    for ($j = $endIndex + 1; $j -lt $lines.Count; $j++) {
      $next = $lines[$j].Trim()
      if ($next -eq "" -or $next -match '^//') { continue }
      if ($next -match '^\{') { $hasOpenBrace = $true }
      break
    }
  }
  if (-not $hasOpenBrace) { return $null }

  $sigText = Collapse-Whitespace (($sigLines -join " "))
  $firstParen = $sigText.IndexOf("(")
  $lastParen = $sigText.LastIndexOf(")")
  $params = ""
  if ($firstParen -ge 0 -and $lastParen -gt $firstParen) {
    $params = $sigText.Substring($firstParen + 1, $lastParen - $firstParen - 1).Trim()
  }

  return [pscustomobject]@{
    Name = $name
    Return = $returnType
    Params = $params
    Signature = $sigText
    StartIndex = $startIndex
    EndIndex = $endIndex
  }
}

function Get-CodeFileLink([string]$aliasPath, [string]$fromFile, [string]$versionRoot) {
  $codeAbs = Convert-AliasToCodeDocAbsolutePath -AliasPath $aliasPath -VersionRoot $versionRoot
  return Get-RelativePathForMarkdownLink -FromFile $fromFile -ToFile $codeAbs
}

function Get-CodeSymbolLink([string]$aliasPath, [string]$fromFile, [string]$versionRoot, [string]$kind, [string]$name, [int]$line) {
  $fileLink = Get-CodeFileLink -aliasPath $aliasPath -fromFile $fromFile -versionRoot $versionRoot
  $anchor = New-SymbolAnchorId -Kind $kind -Name $name -Line $line
  return ('{0}#{1}' -f $fileLink, $anchor)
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
if (-not (Get-Command Convert-AliasToCodeDocAbsolutePath -ErrorAction SilentlyContinue)) {
  throw "Missing tools/_lib/GeneratedCodeNav.ps1 (code-doc link helpers)."
}

$pipelineConfig = Get-GeneratedPipelineConfig -RepoRoot $repoRoot
$pipelineContext = Resolve-GeneratedPipelineContext -ProjectRoot $UnityProjectRoot -RepoRoot $repoRoot -Config $pipelineConfig
$projectRoot = $pipelineContext.projectRoot

$urpPackage = Get-GeneratedPipelinePackage -Packages $pipelineContext.packages -Scope "URP"
if (-not $urpPackage -or -not $urpPackage.root) { throw "URP package not found under: $projectRoot" }
$corePackage = Get-GeneratedPipelinePackage -Packages $pipelineContext.packages -Scope "CORE"
if (-not $corePackage -or -not $corePackage.root) { throw "SRP Core package not found under: $projectRoot" }

$urpRoot = $urpPackage.root
$coreRoot = $corePackage.root
$urpVersion = $urpPackage.version
$coreVersion = $corePackage.version
$urpDirName = $pipelineContext.versionDirName
$generatedRootRelative = $pipelineConfig.generatedRoot -replace '/', [System.IO.Path]::DirectorySeparatorChar
$versionRoot = Join-Path $repoRoot (Join-Path $generatedRootRelative $urpDirName)

$outDir = $OutputDir
if (-not $outDir -or $outDir.Trim() -eq "") {
  $outDir = Join-Path $versionRoot "symbols"
}

if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir | Out-Null }

$roots = @()
foreach ($subdir in @($urpPackage.sourceSubdirs)) {
  $roots += (Join-Path $urpRoot $subdir)
}
foreach ($subdir in @($corePackage.sourceSubdirs)) {
  $roots += (Join-Path $coreRoot $subdir)
}
$files = Get-HlslFiles $roots

$functions = @()
$structs = @()
$macros = @()
$includes = @()

foreach ($file in $files) {
  $path = $file.FullName
  $lines = Get-Content -Path $path -Encoding UTF8
  $extension = $file.Extension.ToLowerInvariant()
  $parseMask = Get-ParseLineMask -lines $lines -extension $extension
  $relPath = Convert-SourcePathToAlias -Path $path -UrpRoot $urpRoot -CoreRoot $coreRoot

  for ($i = 0; $i -lt $lines.Count; $i++) {
    if (-not $parseMask[$i]) { continue }
    $line = $lines[$i]
    $inc = [regex]::Match($line, '^\s*#\s*(include|include_with_pragmas)\s+"([^"]+)"')
    if ($inc.Success) {
      $kindToken = $inc.Groups[1].Value
      $literal = $inc.Groups[2].Value
      $includes += [pscustomobject]@{
        Name = $literal
        Kind = if ($kindToken -eq "include_with_pragmas") { "IncludeWithPragmas" } else { "Include" }
        File = $relPath
        Line = ($i + 1)
      }
    }

    $m = [regex]::Match($line, '^\s*#\s*define\s+([A-Za-z_]\w*)\b(.*)$')
    if ($m.Success) {
      $name = $m.Groups[1].Value
      $rest = $m.Groups[2].Value
      $kind = if ($rest -match '^\s*\(') { "FunctionLike" } else { "ObjectLike" }
      $macros += [pscustomobject]@{
        Name = $name
        Kind = $kind
        File = $relPath
        Line = ($i + 1)
      }
    }
  }

  $inStruct = $false
  $structName = $null
  $structLine = $null
  $structDepth = 0
  $structFields = @()

  for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    $trim = $line.Trim()

    if (-not $inStruct) {
      if (-not $parseMask[$i]) { continue }
      $sm = [regex]::Match($trim, '^\s*struct\s+([A-Za-z_]\w*)\b')
      if (-not $sm.Success) { continue }

      if ($trim -match ';\s*$' -and -not ($trim -match '\{')) { continue }

      $structName = $sm.Groups[1].Value
      $structLine = ($i + 1)
      $structFields = @()
      $structDepth = 0

      $opens = ([regex]::Matches($line, '\{')).Count
      $closes = ([regex]::Matches($line, '\}')).Count
      $structDepth += ($opens - $closes)
      $inStruct = $true
      continue
    }

    $opens = ([regex]::Matches($line, '\{')).Count
    $closes = ([regex]::Matches($line, '\}')).Count
    $structDepth += ($opens - $closes)

    if ($structDepth -ge 1) {
      $fieldLine = (Strip-LineComment $line).Trim()
      if ($fieldLine -and -not ($fieldLine -match '^(#|//)') -and ($fieldLine -match ';\s*$')) {
        $structFields += ($fieldLine.TrimEnd(';').Trim())
      }
    }

    if ($structDepth -le 0) {
      $structs += [pscustomobject]@{
        Name = $structName
        File = $relPath
        Line = $structLine
        Fields = $structFields
      }
      $inStruct = $false
      $structName = $null
      $structLine = $null
      $structDepth = 0
      $structFields = @()
    }
  }

  for ($i = 0; $i -lt $lines.Count; $i++) {
    if (-not $parseMask[$i]) { continue }
    $parsed = TryParse-FunctionDefinitionAt -lines $lines -startIndex $i
    if (-not $parsed) { continue }

    $functions += [pscustomobject]@{
      Name = $parsed.Name
      Return = $parsed.Return
      Params = $parsed.Params
      Signature = $parsed.Signature
      File = $relPath
      Line = ($i + 1)
    }

    if ($parsed.EndIndex -gt $i) { $i = $parsed.EndIndex }
  }
}

$now = Get-Date -Format "yyyy-MM-dd"
$meta = @()
$meta += ('- 생성일: {0}' -f $now)
$meta += ('- URP 버전: "{0}"' -f $urpVersion)
$meta += ('- Core 버전: "{0}"' -f $coreVersion)
$meta += ('- URP 소스: `{0}`' -f (Convert-SourcePathToAlias -Path $urpRoot -UrpRoot $urpRoot -CoreRoot $coreRoot))
$meta += ('- Core 소스: `{0}`' -f (Convert-SourcePathToAlias -Path $coreRoot -UrpRoot $urpRoot -CoreRoot $coreRoot))
$meta += ('- Code Browser: `{0}/{1}/code/index.md`' -f $pipelineConfig.generatedRoot, $urpDirName)

$functionsOut = Join-Path $outDir "functions.md"
$structsOut = Join-Path $outDir "structs.md"
$macrosOut = Join-Path $outDir "macros.md"
$includesOut = Join-Path $outDir "includes.md"
$filesOut = Join-Path $outDir "files.md"
$shaderFilesOut = Join-Path $outDir "shader-files.md"
$computeFilesOut = Join-Path $outDir "compute-files.md"

$md = @()
$md += '---'
$md += 'title: "URP HLSL Functions Index"'
$md += ('description: "Unity {0} URP/Core HLSL 함수 시그니처/정의 위치 모음."' -f $urpDirName)
$md += '---'
$md += ''
$md += '# URP HLSL Functions Index'
$md += ''
$md += $meta
$md += ''
$md += '## Index'
$md += ''
$md += '| Name | Return | Params | File | Line |'
$md += '|---|---|---|---|---:|'
foreach ($f in ($functions | Sort-Object Name, File, Line)) {
  $nameLink = Get-CodeSymbolLink -aliasPath $f.File -fromFile $functionsOut -versionRoot $versionRoot -kind "fn" -name $f.Name -line $f.Line
  $fileLink = Get-CodeFileLink -aliasPath $f.File -fromFile $functionsOut -versionRoot $versionRoot
  $lineLink = ('{0}#code' -f $fileLink)
  $md += ('| [`{0}`]({1}) | `{2}` | `{3}` | [`{4}`]({5}) | [{6}]({7}) |' -f $f.Name, $nameLink, $f.Return, $f.Params, $f.File, $fileLink, $f.Line, $lineLink)
}
$md += ''
$md += "> NOTE: 자동 생성 파일입니다. 정의/시그니처의 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요."
$md | Set-Content -Path $functionsOut -Encoding UTF8

$md = @()
$md += '---'
$md += 'title: "URP HLSL Structs Index"'
$md += ('description: "Unity {0} URP/Core HLSL 구조체 정의/필드 목록 모음."' -f $urpDirName)
$md += '---'
$md += ''
$md += '# URP HLSL Structs Index'
$md += ''
$md += $meta
$md += ''
$md += '## Index'
$md += ''
$md += '| Name | Fields | File | Line |'
$md += '|---|---:|---|---:|'
foreach ($s in ($structs | Sort-Object Name, File, Line)) {
  $nameLink = Get-CodeSymbolLink -aliasPath $s.File -fromFile $structsOut -versionRoot $versionRoot -kind "st" -name $s.Name -line $s.Line
  $fileLink = Get-CodeFileLink -aliasPath $s.File -fromFile $structsOut -versionRoot $versionRoot
  $md += ('| [`{0}`]({1}) | {2} | [`{3}`]({4}) | {5} |' -f $s.Name, $nameLink, $s.Fields.Count, $s.File, $fileLink, $s.Line)
}
$md += ''
$md += '## Fields'
$md += ''
foreach ($s in ($structs | Sort-Object Name, File, Line)) {
  $nameLink = Get-CodeSymbolLink -aliasPath $s.File -fromFile $structsOut -versionRoot $versionRoot -kind "st" -name $s.Name -line $s.Line
  $md += ('### [`{0}`]({1})' -f $s.Name, $nameLink)
  $md += ''
  $md += ('- 정의: `{0}:{1}`' -f $s.File, $s.Line)
  $md += ('- 필드 수: {0}' -f $s.Fields.Count)
  $md += ''
  foreach ($field in $s.Fields) { $md += ('- `{0}`' -f $field) }
  $md += ''
}
$md += "> NOTE: 자동 생성 파일입니다. 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요."
$md | Set-Content -Path $structsOut -Encoding UTF8

$md = @()
$md += '---'
$md += 'title: "URP HLSL Macros Index"'
$md += ('description: "Unity {0} URP/Core HLSL 매크로(#define) 정의 모음."' -f $urpDirName)
$md += '---'
$md += ''
$md += '# URP HLSL Macros Index'
$md += ''
$md += $meta
$md += ''
$md += '| Name | Kind | File | Line |'
$md += '|---|---|---|---:|'
foreach ($m in ($macros | Sort-Object Name, File, Line)) {
  $nameLink = Get-CodeSymbolLink -aliasPath $m.File -fromFile $macrosOut -versionRoot $versionRoot -kind "mc" -name $m.Name -line $m.Line
  $fileLink = Get-CodeFileLink -aliasPath $m.File -fromFile $macrosOut -versionRoot $versionRoot
  $md += ('| [`{0}`]({1}) | `{2}` | [`{3}`]({4}) | {5} |' -f $m.Name, $nameLink, $m.Kind, $m.File, $fileLink, $m.Line)
}
$md += ''
$md += "> NOTE: 자동 생성 파일입니다. 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요."
$md | Set-Content -Path $macrosOut -Encoding UTF8

$md = @()
$md += '---'
$md += 'title: "URP HLSL Includes Index"'
$md += ('description: "Unity {0} URP/Core HLSL include 지시문(#include/#include_with_pragmas) 모음."' -f $urpDirName)
$md += '---'
$md += ''
$md += '# URP HLSL Includes Index'
$md += ''
$md += $meta
$md += ''
$md += '| Include | Kind | File | Line |'
$md += '|---|---|---|---:|'
foreach ($inc in ($includes | Sort-Object Name, File, Line)) {
  $nameLink = Get-CodeSymbolLink -aliasPath $inc.File -fromFile $includesOut -versionRoot $versionRoot -kind "in" -name $inc.Name -line $inc.Line
  $fileLink = Get-CodeFileLink -aliasPath $inc.File -fromFile $includesOut -versionRoot $versionRoot
  $md += ('| [`{0}`]({1}) | `{2}` | [`{3}`]({4}) | {5} |' -f $inc.Name, $nameLink, $inc.Kind, $inc.File, $fileLink, $inc.Line)
}
$md += ''
$md += "> NOTE: 자동 생성 파일입니다. 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요."
$md | Set-Content -Path $includesOut -Encoding UTF8

$fileGroups = @{}
foreach ($f in $functions) {
  if (-not $fileGroups.ContainsKey($f.File)) { $fileGroups[$f.File] = [pscustomobject]@{ File = $f.File; Functions = @(); Structs = @(); Macros = @(); Includes = @() } }
  $fileGroups[$f.File].Functions += $f
}
foreach ($s in $structs) {
  if (-not $fileGroups.ContainsKey($s.File)) { $fileGroups[$s.File] = [pscustomobject]@{ File = $s.File; Functions = @(); Structs = @(); Macros = @(); Includes = @() } }
  $fileGroups[$s.File].Structs += $s
}
foreach ($m in $macros) {
  if (-not $fileGroups.ContainsKey($m.File)) { $fileGroups[$m.File] = [pscustomobject]@{ File = $m.File; Functions = @(); Structs = @(); Macros = @(); Includes = @() } }
  $fileGroups[$m.File].Macros += $m
}
foreach ($inc in $includes) {
  if (-not $fileGroups.ContainsKey($inc.File)) { $fileGroups[$inc.File] = [pscustomobject]@{ File = $inc.File; Functions = @(); Structs = @(); Macros = @(); Includes = @() } }
  $fileGroups[$inc.File].Includes += $inc
}

$sortedFileGroups = @($fileGroups.Values | Sort-Object File)
$shaderOnlyFileGroups = @($sortedFileGroups | Where-Object { $_.File -match '(?i)\.shader$' })
$computeOnlyFileGroups = @($sortedFileGroups | Where-Object { $_.File -match '(?i)\.compute$' })

$md = @()
$md += '---'
$md += 'title: "URP HLSL Files Index"'
$md += ('description: "Unity {0} URP/Core HLSL 파일별 심볼(함수/구조체/매크로/include) 인덱스."' -f $urpDirName)
$md += '---'
$md += ''
$md += '# URP HLSL Files Index'
$md += ''
$md += $meta
$md += ''
$md += '| File | Functions | Structs | Macros | Includes |'
$md += '|---|---:|---:|---:|---:|'
foreach ($g in $sortedFileGroups) {
  $fileLink = Get-CodeFileLink -aliasPath $g.File -fromFile $filesOut -versionRoot $versionRoot
  $md += ('| [`{0}`]({1}) | {2} | {3} | {4} | {5} |' -f $g.File, $fileLink, $g.Functions.Count, $g.Structs.Count, $g.Macros.Count, $g.Includes.Count)
}
$md += ''
$md += '## Details'
$md += ''
foreach ($g in $sortedFileGroups) {
  $fileLink = Get-CodeFileLink -aliasPath $g.File -fromFile $filesOut -versionRoot $versionRoot
  $md += ('### [`{0}`]({1})' -f $g.File, $fileLink)
  $md += ''
  if ($g.Functions.Count -gt 0) {
    $md += '**Functions**'
    foreach ($fn in ($g.Functions | Sort-Object Name, Line)) {
      $symLink = Get-CodeSymbolLink -aliasPath $fn.File -fromFile $filesOut -versionRoot $versionRoot -kind "fn" -name $fn.Name -line $fn.Line
      $md += ('- [`{0} {1}(...)`]({2}) — line {3}' -f $fn.Return, $fn.Name, $symLink, $fn.Line)
    }
    $md += ''
  }
  if ($g.Structs.Count -gt 0) {
    $md += '**Structs**'
    foreach ($st in ($g.Structs | Sort-Object Name, Line)) {
      $symLink = Get-CodeSymbolLink -aliasPath $st.File -fromFile $filesOut -versionRoot $versionRoot -kind "st" -name $st.Name -line $st.Line
      $md += ('- [`{0}`]({1}) — line {2}' -f $st.Name, $symLink, $st.Line)
    }
    $md += ''
  }
  if ($g.Macros.Count -gt 0) {
    $md += '**Macros**'
    foreach ($ma in ($g.Macros | Sort-Object Name, Line)) {
      $symLink = Get-CodeSymbolLink -aliasPath $ma.File -fromFile $filesOut -versionRoot $versionRoot -kind "mc" -name $ma.Name -line $ma.Line
      $md += ('- [`{0}`]({1}) — line {2}' -f $ma.Name, $symLink, $ma.Line)
    }
    $md += ''
  }
  if ($g.Includes.Count -gt 0) {
    $md += '**Includes**'
    foreach ($inc in ($g.Includes | Sort-Object Name, Line)) {
      $symLink = Get-CodeSymbolLink -aliasPath $inc.File -fromFile $filesOut -versionRoot $versionRoot -kind "in" -name $inc.Name -line $inc.Line
      $md += ('- [`{0}`]({1}) — line {2} ({3})' -f $inc.Name, $symLink, $inc.Line, $inc.Kind)
    }
    $md += ''
  }
}
$md += "> NOTE: 자동 생성 파일입니다. 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요."
$md | Set-Content -Path $filesOut -Encoding UTF8

$md = @()
$md += '---'
$md += 'title: "URP Shader Files Index"'
$md += ('description: "Unity {0} URP/Core .shader 파일별 심볼(함수/구조체/매크로/include) 인덱스."' -f $urpDirName)
$md += '---'
$md += ''
$md += '# URP Shader Files Index'
$md += ''
$md += $meta
$md += ''
$md += '| File | Functions | Structs | Macros | Includes |'
$md += '|---|---:|---:|---:|---:|'
foreach ($g in $shaderOnlyFileGroups) {
  $fileLink = Get-CodeFileLink -aliasPath $g.File -fromFile $shaderFilesOut -versionRoot $versionRoot
  $md += ('| [`{0}`]({1}) | {2} | {3} | {4} | {5} |' -f $g.File, $fileLink, $g.Functions.Count, $g.Structs.Count, $g.Macros.Count, $g.Includes.Count)
}
$md += ''
$md += '## Details'
$md += ''
if ($shaderOnlyFileGroups.Count -eq 0) {
  $md += '_No `.shader` files indexed._'
  $md += ''
}
foreach ($g in $shaderOnlyFileGroups) {
  $fileLink = Get-CodeFileLink -aliasPath $g.File -fromFile $shaderFilesOut -versionRoot $versionRoot
  $md += ('### [`{0}`]({1})' -f $g.File, $fileLink)
  $md += ''
  if ($g.Functions.Count -gt 0) {
    $md += '**Functions**'
    foreach ($fn in ($g.Functions | Sort-Object Name, Line)) {
      $symLink = Get-CodeSymbolLink -aliasPath $fn.File -fromFile $shaderFilesOut -versionRoot $versionRoot -kind "fn" -name $fn.Name -line $fn.Line
      $md += ('- [`{0} {1}(...)`]({2}) — line {3}' -f $fn.Return, $fn.Name, $symLink, $fn.Line)
    }
    $md += ''
  }
  if ($g.Structs.Count -gt 0) {
    $md += '**Structs**'
    foreach ($st in ($g.Structs | Sort-Object Name, Line)) {
      $symLink = Get-CodeSymbolLink -aliasPath $st.File -fromFile $shaderFilesOut -versionRoot $versionRoot -kind "st" -name $st.Name -line $st.Line
      $md += ('- [`{0}`]({1}) — line {2}' -f $st.Name, $symLink, $st.Line)
    }
    $md += ''
  }
  if ($g.Macros.Count -gt 0) {
    $md += '**Macros**'
    foreach ($ma in ($g.Macros | Sort-Object Name, Line)) {
      $symLink = Get-CodeSymbolLink -aliasPath $ma.File -fromFile $shaderFilesOut -versionRoot $versionRoot -kind "mc" -name $ma.Name -line $ma.Line
      $md += ('- [`{0}`]({1}) — line {2}' -f $ma.Name, $symLink, $ma.Line)
    }
    $md += ''
  }
  if ($g.Includes.Count -gt 0) {
    $md += '**Includes**'
    foreach ($inc in ($g.Includes | Sort-Object Name, Line)) {
      $symLink = Get-CodeSymbolLink -aliasPath $inc.File -fromFile $shaderFilesOut -versionRoot $versionRoot -kind "in" -name $inc.Name -line $inc.Line
      $md += ('- [`{0}`]({1}) — line {2} ({3})' -f $inc.Name, $symLink, $inc.Line, $inc.Kind)
    }
    $md += ''
  }
}
$md += "> NOTE: 자동 생성 파일입니다. 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요."
$md | Set-Content -Path $shaderFilesOut -Encoding UTF8

$md = @()
$md += '---'
$md += 'title: "URP Compute Files Index"'
$md += ('description: "Unity {0} URP/Core .compute 파일별 심볼(함수/구조체/매크로/include) 인덱스."' -f $urpDirName)
$md += '---'
$md += ''
$md += '# URP Compute Files Index'
$md += ''
$md += $meta
$md += ''
$md += '| File | Functions | Structs | Macros | Includes |'
$md += '|---|---:|---:|---:|---:|'
foreach ($g in $computeOnlyFileGroups) {
  $fileLink = Get-CodeFileLink -aliasPath $g.File -fromFile $computeFilesOut -versionRoot $versionRoot
  $md += ('| [`{0}`]({1}) | {2} | {3} | {4} | {5} |' -f $g.File, $fileLink, $g.Functions.Count, $g.Structs.Count, $g.Macros.Count, $g.Includes.Count)
}
$md += ''
$md += '## Details'
$md += ''
if ($computeOnlyFileGroups.Count -eq 0) {
  $md += '_No `.compute` files indexed._'
  $md += ''
}
foreach ($g in $computeOnlyFileGroups) {
  $fileLink = Get-CodeFileLink -aliasPath $g.File -fromFile $computeFilesOut -versionRoot $versionRoot
  $md += ('### [`{0}`]({1})' -f $g.File, $fileLink)
  $md += ''
  if ($g.Functions.Count -gt 0) {
    $md += '**Functions**'
    foreach ($fn in ($g.Functions | Sort-Object Name, Line)) {
      $symLink = Get-CodeSymbolLink -aliasPath $fn.File -fromFile $computeFilesOut -versionRoot $versionRoot -kind "fn" -name $fn.Name -line $fn.Line
      $md += ('- [`{0} {1}(...)`]({2}) — line {3}' -f $fn.Return, $fn.Name, $symLink, $fn.Line)
    }
    $md += ''
  }
  if ($g.Structs.Count -gt 0) {
    $md += '**Structs**'
    foreach ($st in ($g.Structs | Sort-Object Name, Line)) {
      $symLink = Get-CodeSymbolLink -aliasPath $st.File -fromFile $computeFilesOut -versionRoot $versionRoot -kind "st" -name $st.Name -line $st.Line
      $md += ('- [`{0}`]({1}) — line {2}' -f $st.Name, $symLink, $st.Line)
    }
    $md += ''
  }
  if ($g.Macros.Count -gt 0) {
    $md += '**Macros**'
    foreach ($ma in ($g.Macros | Sort-Object Name, Line)) {
      $symLink = Get-CodeSymbolLink -aliasPath $ma.File -fromFile $computeFilesOut -versionRoot $versionRoot -kind "mc" -name $ma.Name -line $ma.Line
      $md += ('- [`{0}`]({1}) — line {2}' -f $ma.Name, $symLink, $ma.Line)
    }
    $md += ''
  }
  if ($g.Includes.Count -gt 0) {
    $md += '**Includes**'
    foreach ($inc in ($g.Includes | Sort-Object Name, Line)) {
      $symLink = Get-CodeSymbolLink -aliasPath $inc.File -fromFile $computeFilesOut -versionRoot $versionRoot -kind "in" -name $inc.Name -line $inc.Line
      $md += ('- [`{0}`]({1}) — line {2} ({3})' -f $inc.Name, $symLink, $inc.Line, $inc.Kind)
    }
    $md += ''
  }
}
$md += "> NOTE: 자동 생성 파일입니다. 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요."
$md | Set-Content -Path $computeFilesOut -Encoding UTF8

Write-Host "Wrote:"
Write-Host " - $functionsOut"
Write-Host " - $structsOut"
Write-Host " - $macrosOut"
Write-Host " - $includesOut"
Write-Host " - $filesOut"
Write-Host " - $shaderFilesOut"
Write-Host " - $computeFilesOut"

