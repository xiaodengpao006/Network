#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

VERSION="${1:-}"
if [[ -n "$VERSION" ]]; then
  echo "==> Syncing version to v$VERSION ..."
  OLD_VER="$(grep -E 'Version\s*=\s*"' internal/version/version.go | sed -E 's/.*"([^"]+)".*/\1/')"
  TODAY="$(date '+%Y-%m-%d')"
  sed -i -E "s/Version\s*=\s*\"[^\"]+\"/Version = \"$VERSION\"/" internal/version/version.go
  sed -i -E "s/BuildTime\s*=\s*\"[^\"]+\"/BuildTime = \"$TODAY\"/" internal/version/version.go
  sed -i "s/v${OLD_VER}/v${VERSION}/g; s/?v=${OLD_VER}/?v=${VERSION}/g" web/sw.js web/index.html
fi

echo "==> Building Tailwind CSS..."
node scripts/build_tailwind.js

echo "==> Running Frontend Safety Verification..."
node scripts/verify_frontend.js

echo "==> Running Go Vet & Full Test Suite..."
CGO_ENABLED=0 go vet ./...
CGO_ENABLED=0 go test -count=1 ./...

SHA="$(git rev-parse --short HEAD 2>/dev/null || echo dev)"
BT="$(date '+%Y-%m-%d %H:%M')"
LDFLAGS="-s -w -X 'rk-quiz/internal/version.GitCommit=${SHA}' -X 'rk-quiz/internal/version.BuildTime=${BT}'"

echo "==> Building Linux amd64 binary (${SHA}, ${BT})..."
CGO_ENABLED=0 GOOS=linux GOARCH=arm64 go build -trimpath -ldflags="$LDFLAGS" -o quiz-linux-arm64 .
./quiz-linux-amd64 -v || true
