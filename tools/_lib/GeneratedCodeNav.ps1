function Convert-SourcePathToAlias {
  param(
    [Parameter(Mandatory = $true)]
    [string]$Path,
    [Parameter(Mandatory = $false)]
    [string]$UrpRoot,
    [Parameter(Mandatory = $false)]
    [string]$CoreRoot
  )

  $p = $Path
  if ($UrpRoot) { $p = $p.Replace($UrpRoot, "<URP>") }
  if ($CoreRoot) { $p = $p.Replace($CoreRoot, "<CORE>") }
  return ($p -replace '\\', '/')
}

function Convert-AliasToCodeDocRelativePath {
  param(
    [Parameter(Mandatory = $true)]
    [string]$AliasPath
  )

  $normalized = $AliasPath -replace '\\', '/'
  if ($normalized.StartsWith("<URP>/")) {
    return ("code/URP/{0}.md" -f $normalized.Substring("<URP>/".Length))
  }
  if ($normalized.StartsWith("<CORE>/")) {
    return ("code/CORE/{0}.md" -f $normalized.Substring("<CORE>/".Length))
  }

  $safe = $normalized.Trim("<", ">", "/", "\")
  if (-not $safe) { $safe = "unknown" }
  return ("code/UNKNOWN/{0}.md" -f $safe)
}

function Convert-AliasToCodeDocAbsolutePath {
  param(
    [Parameter(Mandatory = $true)]
    [string]$AliasPath,
    [Parameter(Mandatory = $true)]
    [string]$VersionRoot
  )

  $relativePath = Convert-AliasToCodeDocRelativePath -AliasPath $AliasPath
  $osRelativePath = $relativePath -replace '/', [System.IO.Path]::DirectorySeparatorChar
  return (Join-Path $VersionRoot $osRelativePath)
}

function Get-RelativePathForMarkdownLink {
  param(
    [Parameter(Mandatory = $true)]
    [string]$FromFile,
    [Parameter(Mandatory = $true)]
    [string]$ToFile
  )

  $fromDirectory = Split-Path -Parent ([System.IO.Path]::GetFullPath($FromFile))
  $toAbsolute = [System.IO.Path]::GetFullPath($ToFile)

  $fromUri = New-Object System.Uri(($fromDirectory.TrimEnd('\', '/') + [System.IO.Path]::DirectorySeparatorChar))
  $toUri = New-Object System.Uri($toAbsolute)
  $relativeUri = $fromUri.MakeRelativeUri($toUri)
  return [System.Uri]::UnescapeDataString($relativeUri.ToString())
}

function New-SymbolAnchorId {
  param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("fn", "st", "mc", "in")]
    [string]$Kind,
    [Parameter(Mandatory = $true)]
    [string]$Name,
    [Parameter(Mandatory = $true)]
    [int]$Line
  )

  $safe = ($Name.ToLowerInvariant() -replace '[^a-z0-9]+', '-').Trim('-')
  if (-not $safe) { $safe = "sym" }
  return ("{0}-{1}-l{2}" -f $Kind, $safe, $Line)
}


