param(
  [int]$Port = 8080,
  [string]$Root = "c:\MY PROJECT\TRIPZEN\frontend"
)

$ErrorActionPreference = "Stop"

$mimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".png"  = "image/png"
  ".svg"  = "image/svg+xml"
  ".ico"  = "image/x-icon"
  ".webp" = "image/webp"
}

$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$Port/"
$listener.Prefixes.Add($prefix)
$listener.Start()

Write-Host "TRIPZEN static preview server running at $prefix"
Write-Host "Serving directory: $Root"
Write-Host "Note: Install Node.js to run the full Express + PostgreSQL + Redis backend on port 3000."

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response

    try {
      $urlPath = $req.Url.AbsolutePath

      if ($urlPath -eq "/api/health") {
        $json = '{"success":true,"status":"preview","message":"Static preview server running (install Node.js for full Express backend API)."}'
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
        $res.StatusCode = 200
        $res.ContentType = "application/json; charset=utf-8"
        $res.ContentLength64 = $bytes.Length
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
        continue
      }

      if ($urlPath.StartsWith("/api/")) {
        $json = '{"success":false,"error":{"code":"BACKEND_OFFLINE","message":"Full TRIPZEN API requires Node.js backend. Run: cd backend && npm install && npm run dev"}}'
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
        $res.StatusCode = 503
        $res.ContentType = "application/json; charset=utf-8"
        $res.ContentLength64 = $bytes.Length
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
        continue
      }

      $relPath = if ($urlPath -eq "/" -or [string]::IsNullOrWhiteSpace($urlPath)) { "index.html" } else { $urlPath.TrimStart("/").Replace("/", "\") }
      $fullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $relPath))
      $rootFull = [System.IO.Path]::GetFullPath($Root)

      if (-not $fullPath.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
        $res.StatusCode = 403
        continue
      }

      if (-not (Test-Path $fullPath -PathType Leaf)) {
        $res.StatusCode = 404
        $bytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $urlPath")
        $res.ContentType = "text/plain; charset=utf-8"
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
        continue
      }

      $ext = [System.IO.Path]::GetExtension($fullPath).ToLower()
      $res.ContentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
      $bytes = [System.IO.File]::ReadAllBytes($fullPath)
      $res.StatusCode = 200
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } catch {
      $res.StatusCode = 500
    } finally {
      $res.OutputStream.Close()
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
