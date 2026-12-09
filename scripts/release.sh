#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

VERSION="${1:-}"
if [[ -n "$VERSION" ]]; then
  echo "==> Syncing version to v$VERSION ..."
  TODAY="$(date '+%Y-%m-%d')"
  sed -i -E "s/Version\s*=\s*\"[^\"]+\"/Version = \"$VERSION\"/" internal/version/version.go
  sed -i -E "s/BuildTime\s*=\s*\"[^\"]+\"/BuildTime = \"$TODAY\"/" internal/version/version.go
  sed -i -E "0,/\"version\"\s*:\s*\"[^\"]+\"/s//\"version\": \"$VERSION\"/" frontend/package.json
  sed -i -E "s/峰的练习系统 v[0-9]+\.[0-9]+(\.[0-9]+)?/峰的练习系统 v$VERSION/g" frontend/index.html
  sed -i -E "s/\bv[0-9]+\.[0-9]+\.[0-9]+\b/v$VERSION/g" frontend/src/legacy/app-template.html
fi

echo "==> Building Vite + Vue 3 + TypeScript + PWA Frontend..."
(cd frontend && npm run build)

echo "==> Running Frontend Safety Verification..."
node scripts/verify_frontend.js

echo "==> Running Go Vet & Full Test Suite..."
CGO_ENABLED=0 go vet ./...
CGO_ENABLED=0 go test -count=1 ./...

SHA="$(git rev-parse --short HEAD 2>/dev/null || echo dev)"
BT="$(date '+%Y-%m-%d %H:%M')"
LDFLAGS="-s -w -X 'rk-quiz/internal/version.GitCommit=${SHA}' -X 'rk-quiz/internal/version.BuildTime=${BT}'"

echo "==> Building Linux arm64 binary (${SHA}, ${BT})..."
CGO_ENABLED=0 GOOS=linux GOARCH=arm64 go build -trimpath -ldflags="$LDFLAGS" -o quiz-linux-arm64 .
echo "==> Done: quiz-linux-arm64"
