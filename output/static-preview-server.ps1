param([string]$Root,[int]$Port)
Add-Type -AssemblyName System.Web
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://127.0.0.1:$Port/")
$listener.Start()
$contentTypes = @{
  '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='application/javascript; charset=utf-8'; '.json'='application/json; charset=utf-8'; '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.webp'='image/webp'; '.svg'='image/svg+xml'; '.ico'='image/x-icon'; '.xml'='application/xml; charset=utf-8'; '.txt'='text/plain; charset=utf-8'; '.woff'='font/woff'; '.woff2'='font/woff2'; '.map'='application/json; charset=utf-8'
}
try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $requestPath = [System.Uri]::UnescapeDataString($context.Request.Url.AbsolutePath.TrimStart('/'))
    if ([string]::IsNullOrWhiteSpace($requestPath)) { $requestPath = 'index.html' }
    $requestPath = $requestPath -replace '/', [IO.Path]::DirectorySeparatorChar
    $targetPath = Join-Path $Root $requestPath
    if ((Test-Path $targetPath) -and (Get-Item $targetPath).PSIsContainer) {
      $targetPath = Join-Path $targetPath 'index.html'
    }
    if (-not (Test-Path $targetPath)) {
      $fallback = Join-Path $Root ($requestPath + [IO.Path]::DirectorySeparatorChar + 'index.html')
      if (Test-Path $fallback) {
        $targetPath = $fallback
      }
    }
    if (-not (Test-Path $targetPath)) {
      $context.Response.StatusCode = 404
      $bytes = [Text.Encoding]::UTF8.GetBytes('Not found')
      $context.Response.ContentType = 'text/plain; charset=utf-8'
      $context.Response.OutputStream.Write($bytes,0,$bytes.Length)
      $context.Response.Close()
      continue
    }
    $extension = [IO.Path]::GetExtension($targetPath).ToLowerInvariant()
    $context.Response.ContentType = $contentTypes[$extension]
    if (-not $context.Response.ContentType) { $context.Response.ContentType = 'application/octet-stream' }
    $bytes = [IO.File]::ReadAllBytes($targetPath)
    $context.Response.ContentLength64 = $bytes.Length
    $context.Response.OutputStream.Write($bytes,0,$bytes.Length)
    $context.Response.Close()
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
