#!/usr/bin/env bash
# Turn a frame folder into a 1080×1920 clip, for engines that take footage clips instead of frame folders.
#   tools/encode_shot.sh <frameDir> <out.mp4>
set -euo pipefail
ffmpeg -v error -y -framerate 30 -start_number 1 -i "$1/%04d.jpg" -c:v libx264 -preset slow -crf 15 -tune animation -pix_fmt yuv420p -movflags +faststart "$2"
echo "wrote $2"
