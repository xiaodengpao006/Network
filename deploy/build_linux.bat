@echo off
cd /d "%~dp0.."
set CGO_ENABLED=0
set GOOS=linux
set GOARCH=arm64

echo Compiling Linux ARM64 binary...
go build -trimpath -ldflags="-s -w" -o quiz-linux-arm64 .

if %ERRORLEVEL% NEQ 0 (
    echo Build failed!
    exit /b 1
)

echo Build success! quiz-linux-arm64 ready.
