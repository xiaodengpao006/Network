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
    $verText = [System.IO.File]::ReadAllText($verFile, [System.Text.UTF8Encoding]::new($false))
    $oldMatch = [regex]::Match($verText, 'Version\s*=\s*"([^"]+)"')
    if (-not $oldMatch.Success) { throw "Cannot parse Version from $verFile" }
    $oldVer = $oldMatch.Groups[1].Value

    $verText = [regex]::Replace($verText, 'Version\s*=\s*"[^"]+"', "Version = `"$Version`"")
    $today = Get-Date -Format "yyyy-MM-dd"
    $verText = [regex]::Replace($verText, 'BuildTime\s*=\s*"[^"]+"', "BuildTime = `"$today`"")
    [System.IO.File]::WriteAllText($verFile, $verText, [System.Text.UTF8Encoding]::new($false))

    foreach ($f in @("web\sw.js", "web\index.html")) {
      $txt = [System.IO.File]::ReadAllText($f, [System.Text.UTF8Encoding]::new($false))
      $txt = $txt.Replace("v$oldVer", "v$Version").Replace("?v=$oldVer", "?v=$Version")
      [System.IO.File]::WriteAllText($f, $txt, [System.Text.UTF8Encoding]::new($false))
    }
  }

  Write-Host "==> Building Tailwind CSS..." -ForegroundColor Cyan
  node scripts/build_tailwind.js
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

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
