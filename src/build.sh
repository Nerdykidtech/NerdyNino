#!/usr/bin/env bash
# Build the NerdyNino installer ELF (offline ElNino autoloader tile installer).
#
#   1. stage the AppCache page tree from document/en/ps5/elnino + installer/page
#   2. generate cache.appcache + the compressed C file registry
#   3. compile installer.elf in the SDK image (libmicrohttpd + PS5 SDK)
#   4. mirror it to REPO/payloads/nerdynino-installer.elf
#
# Usage: ./build.sh [--no-docker]
# Env:   BUILD_VERSION (default 1.0.0), BUILD_TIME (default now UTC),
#        SDK_IMAGE (default ps5-autoloader-sdk:arm64)
set -euo pipefail
cd "$(dirname "$0")"

REPO_ROOT="$(cd .. && pwd)"
ELNINO="$REPO_ROOT/document/en/ps5/elnino"
VERSION="${BUILD_VERSION:-1.0.0}"
BUILD_TIME="${BUILD_TIME:-$(date -u '+%Y-%m-%d %H:%M:%S UTC')}"
SDK_IMAGE="${SDK_IMAGE:-ps5-autoloader-sdk:arm64}"
export BUILD_VERSION="$VERSION"
export BUILD_TIME

echo "== NerdyNino installer build: v$VERSION ($BUILD_TIME)"

mkdir -p build
python3 installer/tools/gen_version.py --write
python3 installer/tools/stage.py \
    --elnino "$ELNINO" \
    --page installer/page \
    --assets installer/assets \
    --dist build/dist \
    --version "$VERSION"
python3 installer/tools/gen_file_registry.py \
    build/dist installer/include/file_registry.h installer/include/file_registry.c

if [[ "${1:-}" == "--no-docker" ]]; then
    echo "staged + registry generated; skipping docker compile"
    exit 0
fi

if ! docker image inspect "$SDK_IMAGE" >/dev/null 2>&1; then
    echo "SDK image $SDK_IMAGE not found; building it from Dockerfile.sdk..."
    docker build -t "$SDK_IMAGE" -f Dockerfile.sdk .
fi

docker run --rm \
    -u "$(id -u):$(id -g)" \
    -e BUILD_VERSION -e BUILD_TIME -e PS5_PAYLOAD_SDK=/opt/ps5-payload-sdk \
    -v "$REPO_ROOT":/src -w /src/autoloader-1440 \
    "$SDK_IMAGE" make

cp build/nerdynino-installer.elf "$REPO_ROOT/payloads/nerdynino-installer.elf"
echo "== built: $REPO_ROOT/payloads/nerdynino-installer.elf ($(stat -f%z "$REPO_ROOT/payloads/nerdynino-installer.elf" 2>/dev/null || stat -c%s "$REPO_ROOT/payloads/nerdynino-installer.elf") bytes)"
