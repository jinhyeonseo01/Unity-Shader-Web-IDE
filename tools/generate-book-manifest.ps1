param(
    [string]$OutputPath = "web/book-viewer/book-manifest.json"
)

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = (Resolve-Path (Join-Path $scriptDir "..")).Path
$bookRoot = Join-Path $repoRoot "book"
$outputAbs = Join-Path $repoRoot $OutputPath

function Get-RelativePathCompat {
    param(
        [Parameter(Mandatory = $true)][string]$BasePath,
        [Parameter(Mandatory = $true)][string]$TargetPath
    )

    try {
        return [System.IO.Path]::GetRelativePath($BasePath, $TargetPath)
    }
    catch {
        $baseUri = New-Object System.Uri(($BasePath.TrimEnd('\', '/') + [System.IO.Path]::DirectorySeparatorChar))
        $targetUri = New-Object System.Uri($TargetPath)
        return [System.Uri]::UnescapeDataString($baseUri.MakeRelativeUri($targetUri).ToString()).Replace('/', '\')
    }
}

if (-not (Test-Path $bookRoot)) {
    throw "book 디렉터리를 찾을 수 없습니다: $bookRoot"
}

$files = Get-ChildItem -Path $bookRoot -Recurse -File -Filter "*.md" |
    Sort-Object FullName |
    ForEach-Object {
        $relativePath = (Get-RelativePathCompat -BasePath $repoRoot -TargetPath $_.FullName).Replace("\", "/")
        $content = Get-Content -Path $_.FullName -Raw -Encoding UTF8
        $title = $null
        $description = $null

        if ($content -match "(?ms)^---\s*\n(?<fm>.*?)\n---\s*") {
            $frontmatter = $matches["fm"]
            foreach ($line in ($frontmatter -split "`n")) {
                if (-not $title -and $line -match '^\s*title\s*:\s*"?(.+?)"?\s*$') {
                    $title = $matches[1]
                    continue
                }
                if (-not $description -and $line -match '^\s*description\s*:\s*"?(.+?)"?\s*$') {
                    $description = $matches[1]
                }
            }
        }

        if (-not $title) {
            $h1 = ($content -split "`n" | Where-Object { $_ -match '^\s*#\s+.+$' } | Select-Object -First 1)
            if ($h1) {
                $title = ($h1 -replace '^\s*#\s+', '').Trim()
            }
        }

        if (-not $title) {
            $title = [System.IO.Path]::GetFileNameWithoutExtension($_.Name)
        }

        [PSCustomObject]@{
            path = $relativePath
            title = $title
            description = if ($description) { $description } else { "" }
        }
    }

$payload = [PSCustomObject]@{
    generatedAt = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ssK")
    root = "book"
    files = $files
}

$targetDir = Split-Path -Parent $outputAbs
if (-not (Test-Path $targetDir)) {
    New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
}

$json = $payload | ConvertTo-Json -Depth 6
Set-Content -Path $outputAbs -Value $json -Encoding UTF8

Write-Host "Manifest generated: $outputAbs ($($files.Count) files)"
