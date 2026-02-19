function Read-PackageJsonVersion {
  param(
    [Parameter(Mandatory = $true)]
    [string]$PackageRoot
  )

  $pkgJson = Join-Path $PackageRoot "package.json"
  if (-not (Test-Path $pkgJson)) { return $null }
  try {
    $json = Get-Content -Path $pkgJson -Raw -Encoding UTF8 | ConvertFrom-Json
    return $json.version
  }
  catch {
    return $null
  }
}

function Get-GeneratedPipelineConfig {
  param(
    [Parameter(Mandatory = $true)]
    [string]$RepoRoot
  )

  $defaultPackages = @(
    [pscustomobject]@{
      scope = "URP"
      alias = "<URP>"
      packageName = "com.unity.render-pipelines.universal"
      required = $true
      sourceSubdirs = @("ShaderLibrary", "Shaders")
      isPrimary = $true
    },
    [pscustomobject]@{
      scope = "CORE"
      alias = "<CORE>"
      packageName = "com.unity.render-pipelines.core"
      required = $false
      sourceSubdirs = @("ShaderLibrary")
      isPrimary = $false
    }
  )

  $config = [pscustomobject]@{
    generatedRoot = "book/generated"
    publicGeneratedRoot = "book/public/generated"
    versionPrefix = "urp-"
    versionDirPattern = "^urp-[^/]+$"
    packages = $defaultPackages
    featuredShaderAliases = @(
      "<URP>/Shaders/Lit.shader",
      "<URP>/Shaders/Unlit.shader",
      "<URP>/Shaders/ComplexLit.shader",
      "<URP>/Shaders/SimpleLit.shader",
      "<URP>/Shaders/BakedLit.shader"
    )
  }

  $configPath = Join-Path $RepoRoot "tools/generated-pipeline.config.json"
  if (-not (Test-Path $configPath)) {
    return $config
  }

  try {
    $raw = Get-Content -Path $configPath -Raw -Encoding UTF8 | ConvertFrom-Json
  }
  catch {
    return $config
  }

  if ($raw.generatedRoot) { $config.generatedRoot = [string]$raw.generatedRoot }
  if ($raw.publicGeneratedRoot) { $config.publicGeneratedRoot = [string]$raw.publicGeneratedRoot }
  if ($raw.versionPrefix) { $config.versionPrefix = [string]$raw.versionPrefix }
  if ($raw.versionDirPattern) { $config.versionDirPattern = [string]$raw.versionDirPattern }

  if ($raw.featuredShaderAliases) {
    $config.featuredShaderAliases = @($raw.featuredShaderAliases | ForEach-Object { [string]$_ })
  }

  if ($raw.packages -and $raw.packages.Count -gt 0) {
    $packages = @()
    foreach ($pkg in $raw.packages) {
      if (-not $pkg.packageName) { continue }
      $scope = if ($pkg.scope) { [string]$pkg.scope } else { "UNKNOWN" }
      $alias = if ($pkg.alias) { [string]$pkg.alias } else { "<$scope>" }
      $sourceSubdirs = @("ShaderLibrary")
      if ($pkg.sourceSubdirs -and $pkg.sourceSubdirs.Count -gt 0) {
        $sourceSubdirs = @($pkg.sourceSubdirs | ForEach-Object { [string]$_ })
      }
      $packages += [pscustomobject]@{
        scope = $scope
        alias = $alias
        packageName = [string]$pkg.packageName
        required = [bool]$pkg.required
        sourceSubdirs = $sourceSubdirs
        isPrimary = [bool]$pkg.isPrimary
      }
    }
    if ($packages.Count -gt 0) {
      if (-not ($packages | Where-Object { $_.isPrimary } | Select-Object -First 1)) {
        $packages[0].isPrimary = $true
      }
      $config.packages = $packages
    }
  }

  return $config
}

function Get-GeneratedPipelineVersionDirName {
  param(
    [Parameter(Mandatory = $true)]
    [object]$Config,
    [Parameter(Mandatory = $false)]
    [string]$Version
  )

  $prefix = if ($Config.versionPrefix) { [string]$Config.versionPrefix } else { "urp-" }
  $baseVersion = if ($Version -and $Version.Trim() -ne "") { $Version.Trim() } else { "unknown" }
  return "$prefix$baseVersion"
}

function Resolve-GeneratedPipelineContext {
  param(
    [Parameter(Mandatory = $true)]
    [string]$ProjectRoot,
    [Parameter(Mandatory = $true)]
    [string]$RepoRoot,
    [Parameter(Mandatory = $true)]
    [object]$Config
  )

  if (-not (Get-Command Resolve-EmbeddedOrCachePackagePath -ErrorAction SilentlyContinue)) {
    throw "Missing tools/_lib/UnityPackageResolve.ps1 (Resolve-EmbeddedOrCachePackagePath)."
  }

  $resolvedProjectRoot = (Resolve-Path $ProjectRoot).Path
  $packageStates = @()
  foreach ($pkg in $Config.packages) {
    $root = Resolve-EmbeddedOrCachePackagePath -ProjectRoot $resolvedProjectRoot -PackageName $pkg.packageName
    $version = if ($root) { Read-PackageJsonVersion -PackageRoot $root } else { $null }
    $packageStates += [pscustomobject]@{
      scope = [string]$pkg.scope
      alias = [string]$pkg.alias
      packageName = [string]$pkg.packageName
      required = [bool]$pkg.required
      sourceSubdirs = @($pkg.sourceSubdirs)
      isPrimary = [bool]$pkg.isPrimary
      root = $root
      version = $version
    }
  }

  $primary = $packageStates | Where-Object { $_.isPrimary } | Select-Object -First 1
  if (-not $primary) { $primary = $packageStates | Select-Object -First 1 }
  $versionDirName = Get-GeneratedPipelineVersionDirName -Config $Config -Version $primary.version

  return [pscustomobject]@{
    projectRoot = $resolvedProjectRoot
    packages = $packageStates
    primaryPackage = $primary
    versionDirName = $versionDirName
    generatedRootPath = Join-Path $RepoRoot ($Config.generatedRoot -replace '/', [System.IO.Path]::DirectorySeparatorChar)
    publicGeneratedRootPath = Join-Path $RepoRoot ($Config.publicGeneratedRoot -replace '/', [System.IO.Path]::DirectorySeparatorChar)
  }
}

function Get-GeneratedPipelinePackage {
  param(
    [Parameter(Mandatory = $true)]
    [object[]]$Packages,
    [Parameter(Mandatory = $true)]
    [string]$Scope
  )

  return $Packages | Where-Object { $_.scope -eq $Scope } | Select-Object -First 1
}

