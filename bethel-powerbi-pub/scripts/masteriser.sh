#!/usr/bin/env bash
# Mastering de diffusion : durée bornée à 45,000 s, plage vidéo standard (BT.709 limitée),
# H.264 High compatible WhatsApp / Reels / YouTube, AAC 320 kb/s, lecture web rapide.
# Usage : ./scripts/masteriser.sh rendu/brut/xxx.mp4 rendu/xxx.mp4
set -euo pipefail
ENTREE="$1"; SORTIE="$2"
ffmpeg -v error -y -i "$ENTREE" -t 45 \
  -vf "scale=in_range=full:out_range=tv:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset slow -crf 17 -profile:v high -level:v 4.2 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$SORTIE"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,pix_fmt -of compact "$SORTIE"
