@echo off
cd /d "%~dp0.."
set CGO_ENABLED=0
set GOOS=linux
set GOARCH=amd64

echo Compiling Linux AMD64 binary...
go build -ldflags="-s -w" -o quiz-linux-amd64 .

if %ERRORLEVEL% NEQ 0 (
    echo Build failed!
    exit /b 1
)

echo Build success! quiz-linux-amd64 ready.
