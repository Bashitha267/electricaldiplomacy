#!/usr/bin/env bash
# Rebuilds public/hero/*.webp from a source video.
# Usage: scripts/extract-hero-frames.sh input.mp4 [skip_start_frames] [skip_end_frames]
# The shipped clip begins with 8 frames (0.33s) of a storyboard title card, so we skip those, plus the last 2 frames.
set -euo pipefail
IN="$1"; SKIP_START="${2:-8}"; SKIP_END="${3:-2}"
TMP="$(mktemp -d)"
ffmpeg -v error -i "$IN" -vf "scale=1280:-1" -q:v 2 "$TMP/a_%03d.png"
TOTAL=$(ls "$TMP" | wc -l)
mkdir -p public/hero && rm -f public/hero/*.webp
n=0
for ((i=SKIP_START+1; i<=TOTAL-SKIP_END; i++)); do
  n=$((n+1))
  ffmpeg -v error -i "$TMP/a_$(printf %03d $i).png" -c:v libwebp -quality 68 "public/hero/f_$(printf %03d $n).webp" -y
done
echo "wrote $n frames; set TOTAL_FRAMES=$n in src/components/Hero.tsx"
