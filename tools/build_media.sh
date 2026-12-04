#!/usr/bin/env bash
# Rebuild page media from the demo film. Usage: tools/build_media.sh path/to/semoco-demo.mp4
# Needs ffmpeg with libx264, libvpx-vp9 and libopus.
set -euo pipefail
SRC="${1:?path to semoco-demo.mp4}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
A="$ROOT/assets"
mkdir -p "$A/video" "$A/clips"

# Film: H.264 (all browsers) + VP9 fallback.
ffmpeg -nostdin -v error -y -i "$SRC" -c:v libx264 -profile:v main -level 3.1 -pix_fmt yuv420p \
  -crf 25 -preset slow -c:a aac -b:a 96k -movflags +faststart "$A/video/semoco-demo.mp4"
ffmpeg -nostdin -v error -y -i "$SRC" -c:v libvpx-vp9 -b:v 0 -crf 37 -row-mt 1 -c:a libopus -b:a 96k \
  "$A/video/semoco-demo.webm"
ffmpeg -nostdin -v error -y -ss 3.4 -i "$SRC" -frames:v 1 -q:v 3 "$A/video/poster.jpg"

# Gallery clips: id, start, end, caption-band bottom (the 400px crop above it drops the burned-in caption).
while IFS=$'\t' read -r id a b bot; do
  top=$((bot - 400)); d=$(awk "BEGIN{print $b-$a}")
  vf="crop=960:400:0:$top,scale=720:-2,fps=29"
  ffmpeg -nostdin -v error -y -ss "$a" -t "$d" -i "$SRC" -an -vf "$vf" -c:v libx264 -profile:v main \
    -level 3.1 -pix_fmt yuv420p -crf 24 -preset slow -movflags +faststart "$A/clips/$id.mp4"
  ffmpeg -nostdin -v error -y -ss "$a" -t "$d" -i "$SRC" -an -vf "$vf" -c:v libvpx-vp9 -b:v 0 -crf 36 \
    -row-mt 1 "$A/clips/$id.webm"
  ffmpeg -nostdin -v error -y -ss "$a" -i "$SRC" -frames:v 1 -vf "crop=960:400:0:$top,scale=720:-2" \
    -q:v 4 "$A/clips/$id.jpg"
done < "$ROOT/tools/clips.tsv"
echo "done: $(du -sh "$A" | cut -f1)"
