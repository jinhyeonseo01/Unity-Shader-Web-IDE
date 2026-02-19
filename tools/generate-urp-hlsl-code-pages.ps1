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

function Ensure-Dir([string]$path) {
  if (-not (Test-Path $path)) { New-Item -ItemType Directory -Path $path | Out-Null }
}

function Convert-CodeDocPathToAlias([string]$codeRoot, [string]$docPath) {
  if (-not (Test-Path $codeRoot) -or -not (Test-Path $docPath)) { return $null }

  $rootResolved = (Resolve-Path $codeRoot).Path
  $docResolved = (Resolve-Path $docPath).Path
  $rootUri = New-Object System.Uri(($rootResolved.TrimEnd('\') + '\'))
  $docUri = New-Object System.Uri($docResolved)
  $relative = [Uri]::UnescapeDataString($rootUri.MakeRelativeUri($docUri).ToString())
  $relative = $relative.Replace('\', '/')

  if ($relative.ToLowerInvariant().EndsWith(".md")) {
    $relative = $relative.Substring(0, $relative.Length - 3)
  }

  if ($relative.StartsWith("URP/")) {
    return "<URP>/{0}" -f $relative.Substring(4)
  }
  if ($relative.StartsWith("CORE/")) {
    return "<CORE>/{0}" -f $relative.Substring(5)
  }
  return $relative
}

function Write-StaleCodeFallbackPage([string]$docPath, [string]$alias, [string]$versionDir, [string]$dateLabel) {
  $md = @()
  $md += '---'
  $md += ('title: "Shader Viewer - {0} (Unavailable)"' -f $alias)
  $md += ('description: "Unity {0} 생성 런에서 소스가 없어 fallback으로 대체된 코드 문서"' -f $versionDir)
  $md += '---'
  $md += ''
  $md += ('# Shader Code Viewer: `{0}`' -f $alias)
  $md += ''
  $md += ('- 생성일: {0}' -f $dateLabel)
  $md += ('- 상태: Unavailable in current generate run')
  $md += ''
  $md += '> 현재 환경에서는 이 파일의 소스 패키지를 찾지 못해 시맨틱 인덱스/뷰어 메타데이터를 생성하지 못했습니다.'
  $md += ''
  $md += '> 구 코드블록 잔존을 방지하기 위해 fallback 페이지로 교체되었습니다.'

  $md | Set-Content -Path $docPath -Encoding UTF8
}

function Get-SourceFiles([string[]]$roots) {
  $exts = @(".hlsl", ".hlsli", ".cginc", ".shader", ".compute")
  $files = @()
  foreach ($r in $roots) {
    if (-not (Test-Path $r)) { continue }
    $files += Get-ChildItem -Path $r -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $exts -contains $_.Extension.ToLowerInvariant() }
  }
  return $files
}

function Collapse-Whitespace([string]$s) {
  return ([regex]::Replace($s, '\s+', ' ')).Trim()
}

function Escape-HtmlAttr([string]$s) {
  if ($null -eq $s) { return "" }
  $v = $s.Replace("&", "&amp;")
  $v = $v.Replace('"', "&quot;")
  $v = $v.Replace("<", "&lt;")
  $v = $v.Replace(">", "&gt;")
  return $v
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
  if (($after -match ';') -and -not ($after -match '\{')) { return $null }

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
  return [pscustomobject]@{
    Name = $name
    Return = $returnType
    Signature = $sigText
    StartIndex = $startIndex
    EndIndex = $endIndex
  }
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
if (-not (Get-Command Convert-AliasToCodeDocRelativePath -ErrorAction SilentlyContinue)) {
  throw "Missing tools/_lib/GeneratedCodeNav.ps1 (code-doc link helpers)."
}

$pipelineConfig = Get-GeneratedPipelineConfig -RepoRoot $repoRoot
$pipelineContext = Resolve-GeneratedPipelineContext -ProjectRoot $UnityProjectRoot -RepoRoot $repoRoot -Config $pipelineConfig
$projectRoot = $pipelineContext.projectRoot

$urpPackage = Get-GeneratedPipelinePackage -Packages $pipelineContext.packages -Scope "URP"
if (-not $urpPackage -or -not $urpPackage.root) { throw "URP package not found under: $projectRoot" }
$corePackage = Get-GeneratedPipelinePackage -Packages $pipelineContext.packages -Scope "CORE"

$urpRoot = $urpPackage.root
$coreRoot = if ($corePackage) { $corePackage.root } else { $null }
if (-not $coreRoot) {
  Write-Warning "SRP Core package not found under: $projectRoot (URP-only mode)"
}

$urpVersion = $urpPackage.version
$coreVersion = if ($corePackage) { $corePackage.version } else { $null }
$urpDirName = $pipelineContext.versionDirName
$generatedRootRelative = $pipelineConfig.generatedRoot -replace '/', [System.IO.Path]::DirectorySeparatorChar
$versionRoot = Join-Path $repoRoot (Join-Path $generatedRootRelative $urpDirName)

$codeRoot = $OutputDir
if (-not $codeRoot -or $codeRoot.Trim() -eq "") {
  $codeRoot = Join-Path $versionRoot "code"
}
Ensure-Dir $codeRoot

$roots = @()
foreach ($subdir in @($urpPackage.sourceSubdirs)) {
  $roots += (Join-Path $urpRoot $subdir)
}
if ($coreRoot -and $corePackage) {
  foreach ($subdir in @($corePackage.sourceSubdirs)) {
    $roots += (Join-Path $coreRoot $subdir)
  }
}

$sourceFiles = Get-SourceFiles -roots $roots
$rows = @()
$generatedPaths = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
$now = Get-Date -Format "yyyy-MM-dd"

foreach ($file in ($sourceFiles | Sort-Object FullName)) {
  $lines = Get-Content -Path $file.FullName -Encoding UTF8
  $alias = Convert-SourcePathToAlias -Path $file.FullName -UrpRoot $urpRoot -CoreRoot $coreRoot
  $codeRelative = Convert-AliasToCodeDocRelativePath -AliasPath $alias
  $codeOutPath = Join-Path $versionRoot ($codeRelative -replace '/', [System.IO.Path]::DirectorySeparatorChar)
  $codeOutDir = Split-Path -Parent $codeOutPath
  Ensure-Dir $codeOutDir

  $functions = @()
  $structs = @()
  $macros = @()
  $includes = @()

  for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    $im = [regex]::Match($line, '^\s*#\s*include(?:_with_pragmas)?\s+"([^"]+)"')
    if ($im.Success) {
      $includePath = $im.Groups[1].Value
      $includes += [pscustomobject]@{
        Kind = "in"
        Name = $includePath
        Line = ($i + 1)
        Snippet = $line.Trim()
      }
    }

    $mm = [regex]::Match($line, '^\s*#\s*define\s+([A-Za-z_]\w*)\b')
    if ($mm.Success) {
      $macros += [pscustomobject]@{
        Kind = "mc"
        Name = $mm.Groups[1].Value
        Line = ($i + 1)
        Snippet = $line.Trim()
      }
    }

    $sm = [regex]::Match($line, '^\s*struct\s+([A-Za-z_]\w*)\b')
    if ($sm.Success -and -not ($line -match ';\s*$' -and -not ($line -match '\{'))) {
      $structs += [pscustomobject]@{
        Kind = "st"
        Name = $sm.Groups[1].Value
        Line = ($i + 1)
        Snippet = $line.Trim()
      }
    }
  }

  for ($i = 0; $i -lt $lines.Count; $i++) {
    $parsed = TryParse-FunctionDefinitionAt -lines $lines -startIndex $i
    if (-not $parsed) { continue }
    $functions += [pscustomobject]@{
      Kind = "fn"
      Name = $parsed.Name
      Line = ($i + 1)
      Signature = $parsed.Signature
      Snippet = $lines[$i].Trim()
    }
    if ($parsed.EndIndex -gt $i) { $i = $parsed.EndIndex }
  }

  $allSymbols = @()
  foreach ($fn in $functions) {
    $allSymbols += [pscustomobject]@{
      Kind = "fn"
      Name = $fn.Name
      Line = $fn.Line
      Label = "Function"
      Snippet = $fn.Signature
      Anchor = New-SymbolAnchorId -Kind "fn" -Name $fn.Name -Line $fn.Line
    }
  }
  foreach ($st in $structs) {
    $allSymbols += [pscustomobject]@{
      Kind = "st"
      Name = $st.Name
      Line = $st.Line
      Label = "Struct"
      Snippet = $st.Snippet
      Anchor = New-SymbolAnchorId -Kind "st" -Name $st.Name -Line $st.Line
    }
  }
  foreach ($mc in $macros) {
    $allSymbols += [pscustomobject]@{
      Kind = "mc"
      Name = $mc.Name
      Line = $mc.Line
      Label = "Macro"
      Snippet = $mc.Snippet
      Anchor = New-SymbolAnchorId -Kind "mc" -Name $mc.Name -Line $mc.Line
    }
  }
  foreach ($inc in $includes) {
    $allSymbols += [pscustomobject]@{
      Kind = "in"
      Name = $inc.Name
      Line = $inc.Line
      Label = "Include"
      Snippet = $inc.Snippet
      Anchor = New-SymbolAnchorId -Kind "in" -Name $inc.Name -Line $inc.Line
    }
  }
  $allSymbols = $allSymbols | Sort-Object Line, Kind, Name

  $routePath = ("/generated/{0}/{1}" -f $urpDirName, ($codeRelative -replace '\.md$', ''))
  $routePath = $routePath -replace '\\', '/'
  $escapedAlias = Escape-HtmlAttr $alias
  $escapedVersion = Escape-HtmlAttr $urpDirName
  $escapedRoute = Escape-HtmlAttr $routePath

  $indexPath = Join-Path $codeRoot "index.md"
  $symbolsFunctions = Join-Path $versionRoot "symbols/functions.md"
  $symbolsStructs = Join-Path $versionRoot "symbols/structs.md"
  $symbolsMacros = Join-Path $versionRoot "symbols/macros.md"
  $symbolsIncludes = Join-Path $versionRoot "symbols/includes.md"
  $symbolsComputeFiles = Join-Path $versionRoot "symbols/compute-files.md"
  $xrefPath = Join-Path $versionRoot "xref/lit-key-symbols.md"

  $linkCodeIndex = Get-RelativePathForMarkdownLink -FromFile $codeOutPath -ToFile $indexPath
  $linkFunctions = Get-RelativePathForMarkdownLink -FromFile $codeOutPath -ToFile $symbolsFunctions
  $linkStructs = Get-RelativePathForMarkdownLink -FromFile $codeOutPath -ToFile $symbolsStructs
  $linkMacros = Get-RelativePathForMarkdownLink -FromFile $codeOutPath -ToFile $symbolsMacros
  $linkIncludes = Get-RelativePathForMarkdownLink -FromFile $codeOutPath -ToFile $symbolsIncludes
  $linkComputeFiles = Get-RelativePathForMarkdownLink -FromFile $codeOutPath -ToFile $symbolsComputeFiles
  $linkXref = Get-RelativePathForMarkdownLink -FromFile $codeOutPath -ToFile $xrefPath

  $md = @()
  $md += '---'
  $md += ('title: "Shader Viewer - {0}"' -f $alias)
  $md += ('description: "Unity {0} Shader/HLSL Code Viewer"' -f $urpDirName)
  $md += '---'
  $md += ''
  $md += ('# Shader Code Viewer: `{0}`' -f $alias)
  $md += ''
  $md += ('- 생성일: {0}' -f $now)
  $md += ('- URP 버전: "{0}"' -f $urpVersion)
  $md += ('- Core 버전: "{0}"' -f $coreVersion)
  $md += ('- 라인 수: {0}' -f $lines.Count)
  $md += ('- 파일 인덱스: [code/index.md]({0})' -f $linkCodeIndex)
  $md += ('- 함수 인덱스: [symbols/functions.md]({0})' -f $linkFunctions)
  $md += ('- 구조체 인덱스: [symbols/structs.md]({0})' -f $linkStructs)
  $md += ('- 매크로 인덱스: [symbols/macros.md]({0})' -f $linkMacros)
  $md += ('- include 인덱스: [symbols/includes.md]({0})' -f $linkIncludes)
  $md += ('- compute 파일 인덱스: [symbols/compute-files.md]({0})' -f $linkComputeFiles)
  $md += ('- Lit 키 심볼 xref: [xref/lit-key-symbols.md]({0})' -f $linkXref)
  $md += ''
  $md += '## Symbol Index'
  $md += ''
  if ($allSymbols.Count -eq 0) {
    $md += '- (추출된 함수/구조체/매크로/include 없음)'
  }
  else {
    $md += '| Kind | Name | Line | Jump |'
    $md += '|---|---|---:|---|'
    foreach ($sym in $allSymbols) {
      $md += ('| {0} | `{1}` | {2} | [go](#{3}) |' -f $sym.Label, $sym.Name, $sym.Line, $sym.Anchor)
    }
  }
  $md += ''
  $md += '## Shader Code Viewer'
  $md += ''
  $md += '<a id="code"></a>'
  $md += ('<div data-shader-viewer-root data-viewer-version="{0}" data-file-id="{1}" data-route-path="{2}" class="shader-code-viewer-root"></div>' -f $escapedVersion, $escapedAlias, $escapedRoute)
  $md += ''
  $md += '> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.'
  $md += ''
  $md += '<div class="shader-viewer-legacy-anchors" aria-hidden="true">'
  foreach ($sym in $allSymbols) {
    $md += ('<a id="{0}"></a>' -f $sym.Anchor)
  }
  $md += '</div>'

  $md | Set-Content -Path $codeOutPath -Encoding UTF8
  [void]$generatedPaths.Add((Resolve-Path $codeOutPath).Path)

  $rows += [pscustomobject]@{
    Alias = $alias
    OutPath = $codeOutPath
    Type = $file.Extension.ToLowerInvariant()
    Lines = $lines.Count
    Functions = $functions.Count
    Structs = $structs.Count
    Macros = $macros.Count
    Includes = $includes.Count
  }
}

$indexOut = Join-Path $codeRoot "index.md"
$staleRewritten = 0
$existingDocs = Get-ChildItem -Path $codeRoot -Recurse -File -Filter "*.md" -ErrorAction SilentlyContinue
foreach ($doc in $existingDocs) {
  if ($doc.FullName -ieq $indexOut) { continue }
  if ($generatedPaths.Contains($doc.FullName)) { continue }

  $staleAlias = Convert-CodeDocPathToAlias -codeRoot $codeRoot -docPath $doc.FullName
  if ($null -eq $staleAlias -or $staleAlias.Trim() -eq "") { continue }

  Write-StaleCodeFallbackPage -docPath $doc.FullName -alias $staleAlias -versionDir $urpDirName -dateLabel $now
  $staleRewritten++
}

$md = @()
$md += '---'
$md += 'title: "Shader Code Viewer Index"'
$md += ('description: "Unity {0} URP/Core HLSL + Shader Viewer 파일 인덱스."' -f $urpDirName)
$md += '---'
$md += ''
$md += '# Shader Code Viewer Index'
$md += ''
$md += ('- 생성일: {0}' -f $now)
$md += ('- URP 버전: "{0}"' -f $urpVersion)
$md += ('- Core 버전: "{0}"' -f $coreVersion)
$md += ('- 파일 수: {0}' -f $rows.Count)
$md += ''
$md += '## Links'
$md += ''
$md += '- [symbols/functions.md](../symbols/functions.md)'
$md += '- [symbols/structs.md](../symbols/structs.md)'
$md += '- [symbols/macros.md](../symbols/macros.md)'
$md += '- [symbols/includes.md](../symbols/includes.md)'
$md += '- [symbols/files.md](../symbols/files.md)'
$md += '- [symbols/shader-files.md](../symbols/shader-files.md)'
$md += '- [symbols/compute-files.md](../symbols/compute-files.md)'
$md += '- [xref/lit-key-symbols.md](../xref/lit-key-symbols.md)'
$md += '- [graph-view/index.md](../../graph-view/index.md)'
$md += ''
$featuredShaderAliases = @($pipelineConfig.featuredShaderAliases)
$featuredRows = @()
foreach ($alias in $featuredShaderAliases) {
  $found = $rows | Where-Object { $_.Alias -eq $alias } | Select-Object -First 1
  if ($found) { $featuredRows += $found }
}
if ($featuredRows.Count -gt 0) {
  $md += '## Featured Shader Pages'
  $md += ''
  foreach ($row in $featuredRows) {
    $link = Get-RelativePathForMarkdownLink -FromFile $indexOut -ToFile $row.OutPath
    $md += ('- [`{0}`]({1})' -f $row.Alias, $link)
  }
  $md += ''
}
$md += '## Files'
$md += ''
$md += '| File | Type | Lines | Functions | Structs | Macros | Includes |'
$md += '|---|---|---:|---:|---:|---:|---:|'
foreach ($row in ($rows | Sort-Object Alias)) {
  $link = Get-RelativePathForMarkdownLink -FromFile $indexOut -ToFile $row.OutPath
  $md += ('| [`{0}`]({1}) | `{2}` | {3} | {4} | {5} | {6} | {7} |' -f $row.Alias, $link, $row.Type, $row.Lines, $row.Functions, $row.Structs, $row.Macros, $row.Includes)
}

$md | Set-Content -Path $indexOut -Encoding UTF8

Write-Host "Wrote code pages:"
Write-Host " - $indexOut"
Write-Host (" - file pages: {0}" -f $rows.Count)
Write-Host (" - stale fallback pages: {0}" -f $staleRewritten)


