#!/usr/bin/env bash
# Bina semula video daripada sumber. Perlu: node, python3 + numpy, ffmpeg, fon Inter.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p i f t
OUT="${1:-../video/e-JARR-Kesinambungan-e-RHU-v2.mp4}"
# Bingkai intro rasmi e-JARR (7.2 s, 30 fps)
ffmpeg -v error -y -i ../assets/e-JARR-Intro-1080p.mp4 -t 7.2 \
  -vf "fps=30,scale=in_color_matrix=bt709:in_range=tv:out_range=pc:out_color_matrix=bt601,format=yuvj444p" -q:v 1 i/%03d.jpg
node build.js
python3 mix.py
N=4; pids=()
for ((w=0; w<N; w++)); do node shot.js r "$w" "$N" & pids+=($!); done
for p in "${pids[@]}"; do wait "$p"; done
ffmpeg -v error -y -framerate 30 -i f/%05d.jpg -i mix.wav -map 0:v -map 1:a \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 17 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -af "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000" -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "Siap: $OUT"
