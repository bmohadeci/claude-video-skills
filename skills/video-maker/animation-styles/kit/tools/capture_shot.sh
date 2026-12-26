#!/usr/bin/env bash
# Capture one shot to numbered JPGs (1-based, 4 digits, 30 fps) with its own reload-free server.
#   tools/capture_shot.sh <page> <scene> <seconds> <outDir> [tagSeconds=-1] [port=5199]
# <page> is a folder under kit/ holding index.html: a reel name (reels/<name>) or a path such as styles/paper-cut.
# e.g. tools/capture_shot.sh my-reel beach 3.4 ../frames/myreel-s01 1.2
# Writes ceil(seconds*30)+2 frames at 1080×1920, or 1920×1080 when the page's common.ts has WIDE = true (or SHAPE=wide), then checks them for jumps.
set -euo pipefail
cd "$(dirname "$0")/.."
for c in "$HOME/.venv/video-skills/Scripts/python.exe" "$HOME/.venv/video-skills/bin/python3"; do [ -z "${PY:-}" ] && [ -x "$c" ] && PY=$c; done; PY=${PY:-python}
page=$1 scene=$2 dur=$3 out=$4 tag=${5:--1} port=${6:-5199}
case "$page" in */*) ;; *) page="reels/$page" ;; esac
shape=${SHAPE:-$(grep -qs '^export const WIDE = true' "$page/common.ts" && echo wide || echo tall)}
case "$shape" in tall) size="1080 1920" ;; wide) size="1920 1080" ;; *) echo "SHAPE must be tall or wide" >&2; exit 1 ;; esac
frames=$(${PY:-python} -c "import math;print(math.ceil($dur*30)+2)")
png=$(mktemp -d)
npx vite --config vite.capture.config.ts --port "$port" --strictPort >/dev/null 2>&1 & vpid=$!
trap 'kill $vpid 2>/dev/null; rm -rf "$png"' EXIT
for i in $(seq 1 50); do curl -s "http://127.0.0.1:$port/" >/dev/null && break; sleep 0.2; done
node scripts/capture.ts "http://127.0.0.1:$port/$page/index.html?scene=$scene&dur=$dur&tag=$tag&debug" "$png" "$frames" 30 $size | tail -1
mkdir -p "$out"; rm -f "$out"/*.jpg
ffmpeg -v error -y -i "$png/f%04d.png" -start_number 1 -q:v 2 "$out/%04d.jpg"
echo "$(ls "$out" | wc -l | tr -d ' ') frames in $out"
${PY:-python} tools/check_jumps.py "$out"
