function Resolve-EmbeddedOrCachePackagePath {
  param(
    [Parameter(Mandatory = $true)]
    [string]$ProjectRoot,

    [Parameter(Mandatory = $true)]
    [string]$PackageName
  )

  $root = (Resolve-Path $ProjectRoot).Path

  $embedded = Join-Path $root (Join-Path "Packages" $PackageName)
  if (Test-Path $embedded) { return (Resolve-Path $embedded).Path }

  $cacheRoot = Join-Path $root "Library/PackageCache"
  if (-not (Test-Path $cacheRoot)) { return $null }

  $candidates = Get-ChildItem -Path $cacheRoot -Directory -Filter "$PackageName@*" -ErrorAction SilentlyContinue
  if (-not $candidates -or $candidates.Count -eq 0) { return $null }

  $rows = foreach ($c in $candidates) {
    $pkgJson = Join-Path $c.FullName "package.json"
    $version = $null
    $versionObj = [version]"0.0.0"

    if (Test-Path $pkgJson) {
      try {
        $json = Get-Content -Path $pkgJson -Raw -Encoding UTF8 | ConvertFrom-Json
        $version = $json.version
        if ($version) { $versionObj = [version]$version }
      }
      catch { }
    }

    [pscustomobject]@{
      Path = $c.FullName
      Name = $c.Name
      Version = $version
      VersionObj = $versionObj
    }
  }

  $best = $rows | Sort-Object -Property @{ Expression = "VersionObj"; Descending = $true }, @{ Expression = "Name"; Descending = $true } | Select-Object -First 1
  if (-not $best) { return $null }

  return (Resolve-Path $best.Path).Path
}
