param(
  [string]$Version = ""
)

$ErrorActionPreference = "Stop"
$rootDir = Split-Path -Parent $PSScriptRoot
Push-Location $rootDir

try {
  if ($Version -ne "") {
    Write-Host "==> Syncing version to v$Version ..." -ForegroundColor Cyan
    $verFile = "internal\version\version.go"
    $verText = [System.IO.File]::ReadAllText((Join-Path $rootDir $verFile), [System.Text.UTF8Encoding]::new($false))
    $verText = [regex]::Replace($verText, 'Version\s*=\s*"[^"]+"', "Version = `"$Version`"")
    $today = Get-Date -Format "yyyy-MM-dd"
    $verText = [regex]::Replace($verText, 'BuildTime\s*=\s*"[^"]+"', "BuildTime = `"$today`"")
    [System.IO.File]::WriteAllText((Join-Path $rootDir $verFile), $verText, [System.Text.UTF8Encoding]::new($false))

    $pkgPath = Join-Path $rootDir "frontend\package.json"
    if (Test-Path $pkgPath) {
      $pkgText = [System.IO.File]::ReadAllText($pkgPath, [System.Text.UTF8Encoding]::new($false))
      $pkgText = [regex]::Replace($pkgText, '"version"\s*:\s*"[^"]+"', "`"version`": `"$Version`"", 1)
      [System.IO.File]::WriteAllText($pkgPath, $pkgText, [System.Text.UTF8Encoding]::new($false))
    }

    $feIndexPath = Join-Path $rootDir "frontend\index.html"
    if (Test-Path $feIndexPath) {
      $feIdxText = [System.IO.File]::ReadAllText($feIndexPath, [System.Text.UTF8Encoding]::new($false))
      $feIdxText = [regex]::Replace($feIdxText, '峰的练习系统 v[0-9]+\.[0-9]+(?:\.[0-9]+)?', "峰的练习系统 v$Version")
      [System.IO.File]::WriteAllText($feIndexPath, $feIdxText, [System.Text.UTF8Encoding]::new($false))
    }

    $feTplPath = Join-Path $rootDir "frontend\src\legacy\app-template.html"
    if (Test-Path $feTplPath) {
      $feTplText = [System.IO.File]::ReadAllText($feTplPath, [System.Text.UTF8Encoding]::new($false))
      $feTplText = [regex]::Replace($feTplText, '\bv[0-9]+\.[0-9]+\.[0-9]+\b', "v$Version")
      [System.IO.File]::WriteAllText($feTplPath, $feTplText, [System.Text.UTF8Encoding]::new($false))
    }
  }

  Write-Host "==> Building Vite + Vue 3 + TypeScript + PWA Frontend (1:1 Original UI)..." -ForegroundColor Cyan
  Push-Location "frontend"
  try {
    npm.cmd run build
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  } finally {
    Pop-Location
  }

  Write-Host "==> Running Frontend Safety Verification..." -ForegroundColor Cyan
  node scripts/verify_frontend.js
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

  Write-Host "==> Running Go Vet & Full Test Suite..." -ForegroundColor Cyan
  $env:CGO_ENABLED = "0"
  go vet ./...
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  go test -count=1 ./...
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

  $sha = (git rev-parse --short HEAD 2>$null)
  if (-not $sha) { $sha = "dev" }
  $bt = Get-Date -Format "yyyy-MM-dd HH:mm"
  $ldflags = "-s -w -X 'rk-quiz/internal/version.GitCommit=$sha' -X 'rk-quiz/internal/version.BuildTime=$bt'"

  Write-Host "==> Building Windows & Linux (arm64) binaries ($sha, $bt)..." -ForegroundColor Cyan
  go build -trimpath -ldflags="$ldflags" -o quiz.exe .
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

  $env:GOOS = "linux"
  $env:GOARCH = "arm64"
  go build -trimpath -ldflags="$ldflags" -o quiz-linux-arm64 .
  $buildExit = $LASTEXITCODE
  Remove-Item Env:GOOS, Env:GOARCH -ErrorAction SilentlyContinue
  if ($buildExit -ne 0) { exit $buildExit }

  Write-Host "==> Binary Version Check:" -ForegroundColor Green
  .\quiz.exe -v
} finally {
  Pop-Location
}
