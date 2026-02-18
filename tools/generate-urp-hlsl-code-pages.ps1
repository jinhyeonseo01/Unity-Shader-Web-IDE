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

function Ensure-Dir([string]$path) {
  if (-not (Test-Path $path)) { New-Item -ItemType Directory -Path $path | Out-Null }
}

function Get-SourceFiles([string[]]$roots) {
  $exts = @(".hlsl", ".hlsli", ".cginc", ".shader")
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
if (-not (Get-Command Convert-AliasToCodeDocRelativePath -ErrorAction SilentlyContinue)) {
  throw "Missing tools/_lib/GeneratedCodeNav.ps1 (code-doc link helpers)."
}

$projectRoot = (Resolve-Path $UnityProjectRoot).Path
$urpRoot = Resolve-EmbeddedOrCachePackagePath -ProjectRoot $projectRoot -PackageName "com.unity.render-pipelines.universal"
if (-not $urpRoot) { throw "URP package not found under: $projectRoot" }

$coreRoot = Resolve-EmbeddedOrCachePackagePath -ProjectRoot $projectRoot -PackageName "com.unity.render-pipelines.core"
if (-not $coreRoot) {
  Write-Warning "SRP Core package not found under: $projectRoot (URP-only mode)"
}

$urpVersion = Read-PackageJsonVersion $urpRoot
$coreVersion = if ($coreRoot) { Read-PackageJsonVersion $coreRoot } else { $null }
$urpDirName = if ($urpVersion) { "urp-$urpVersion" } else { "urp-unknown" }
$versionRoot = Join-Path $repoRoot (Join-Path "book/generated" $urpDirName)

$codeRoot = $OutputDir
if (-not $codeRoot -or $codeRoot.Trim() -eq "") {
  $codeRoot = Join-Path $versionRoot "code"
}
Ensure-Dir $codeRoot

$roots = @(
  (Join-Path $urpRoot "ShaderLibrary"),
  (Join-Path $urpRoot "Shaders")
)
if ($coreRoot) {
  $roots += (Join-Path $coreRoot "ShaderLibrary")
}

$sourceFiles = Get-SourceFiles -roots $roots
$rows = @()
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

  for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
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
  $xrefPath = Join-Path $versionRoot "xref/lit-key-symbols.md"

  $linkCodeIndex = Get-RelativePathForMarkdownLink -FromFile $codeOutPath -ToFile $indexPath
  $linkFunctions = Get-RelativePathForMarkdownLink -FromFile $codeOutPath -ToFile $symbolsFunctions
  $linkStructs = Get-RelativePathForMarkdownLink -FromFile $codeOutPath -ToFile $symbolsStructs
  $linkMacros = Get-RelativePathForMarkdownLink -FromFile $codeOutPath -ToFile $symbolsMacros
  $linkXref = Get-RelativePathForMarkdownLink -FromFile $codeOutPath -ToFile $xrefPath

  $md = @()
  $md += '---'
  $md += ('title: "(Shader Code Viewer) {0}"' -f $alias)
  $md += ('description: "{0} 기반 읽기 전용 Shader Code Viewer (정적 인덱스)"' -f $urpDirName)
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
  $md += ('- Lit 키 심볼 xref: [xref/lit-key-symbols.md]({0})' -f $linkXref)
  $md += ''
  $md += '## Symbol Index'
  $md += ''
  if ($allSymbols.Count -eq 0) {
    $md += '- (추출된 함수/구조체/매크로 없음)'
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

  $rows += [pscustomobject]@{
    Alias = $alias
    OutPath = $codeOutPath
    Type = $file.Extension.ToLowerInvariant()
    Lines = $lines.Count
    Functions = $functions.Count
    Structs = $structs.Count
    Macros = $macros.Count
  }
}

$indexOut = Join-Path $codeRoot "index.md"
$md = @()
$md += '---'
$md += 'title: "(Generated) Shader Code Viewer Index"'
$md += ('description: "{0} 기반 URP/Core HLSL + Shader 뷰어 파일 인덱스"' -f $urpDirName)
$md += '---'
$md += ''
$md += '# (Generated) Shader Code Viewer Index'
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
$md += '- [symbols/files.md](../symbols/files.md)'
$md += '- [xref/lit-key-symbols.md](../xref/lit-key-symbols.md)'
$md += ''
$md += '## Files'
$md += ''
$md += '| File | Type | Lines | Functions | Structs | Macros |'
$md += '|---|---|---:|---:|---:|---:|'
foreach ($row in ($rows | Sort-Object Alias)) {
  $link = Get-RelativePathForMarkdownLink -FromFile $indexOut -ToFile $row.OutPath
  $md += ('| [`{0}`]({1}) | `{2}` | {3} | {4} | {5} | {6} |' -f $row.Alias, $link, $row.Type, $row.Lines, $row.Functions, $row.Structs, $row.Macros)
}

$md | Set-Content -Path $indexOut -Encoding UTF8

Write-Host "Wrote code pages:"
Write-Host " - $indexOut"
Write-Host (" - file pages: {0}" -f $rows.Count)


