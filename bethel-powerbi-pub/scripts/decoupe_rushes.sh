#!/usr/bin/env bash
# Découpe, stabilise et étalonne les plans retenus dans les rushes de la salle de formation.
# Seuls les plans où toute la salle est visible + les plans « formateur » sont conservés.
#
# Usage : RUSHES=/chemin/vers/les/rushes ./scripts/decoupe_rushes.sh
# Les rushes attendus (noms d'origine) :
#   20260622_190112.mp4  (formateur au tableau + vue d'ensemble)
#   20260622_185951.mp4  (participants sur ordinateurs)
#   20260622_191035.mp4  (formateur + vue d'ensemble)
set -euo pipefail
cd "$(dirname "$0")/.."
RUSHES="${RUSHES:-rushes}"
OUT=public/clips
TMP=$(mktemp -d)
mkdir -p "$OUT"

trouve() { ls "$RUSHES"/*"$1"* | head -1; }

# nom | rush | début (s) | durée (s)
PLANS=(
  "salle_large_1|20260622_191035|15.0|3.5"
  "formateur_1|20260622_190112|5.5|3.5"
  "participants_pc|20260622_185951|5.0|3.5"
  "formateur_2|20260622_191035|7.5|3.5"
  "salle_large_2|20260622_190112|14.5|3.5"
)

# Étalonnage « corporate premium » : contraste, hautes lumières du projecteur maîtrisées,
# ombres légèrement froides, hautes lumières chaudes (cohérent avec l'orange de la marque).
GRADE="hqdn3d=1.5:1.5:4:4,\
eq=contrast=1.12:brightness=-0.01:saturation=1.18:gamma=0.97,\
curves=master='0/0.02 0.25/0.27 0.6/0.63 0.9/0.87 1/0.93',\
colorbalance=rs=-0.04:bs=0.05:rh=0.05:bh=-0.05,\
scale=1920:1080:flags=lanczos,unsharp=5:5:0.6:5:5:0.0,format=yuv420p"

for p in "${PLANS[@]}"; do
  IFS='|' read -r nom rush debut duree <<< "$p"
  src=$(trouve "$rush")
  echo "→ $nom  ($src  ${debut}s +${duree}s)"
  ffmpeg -v error -y -ss "$debut" -t "$duree" -i "$src" -an -c:v libx264 -crf 10 -preset veryfast "$TMP/$nom.mp4"
  ffmpeg -v error -y -i "$TMP/$nom.mp4" -vf vidstabdetect=shakiness=6:accuracy=12:result="$TMP/$nom.trf" -f null -
  ffmpeg -v error -y -i "$TMP/$nom.mp4" \
    -vf "vidstabtransform=input=$TMP/$nom.trf:smoothing=30:zoom=4:optzoom=0,$GRADE" \
    -r 30 -an -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -movflags +faststart "$OUT/$nom.mp4"
done
rm -rf "$TMP"
echo "Plans prêts dans $OUT"
