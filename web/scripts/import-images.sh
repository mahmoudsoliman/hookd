#!/usr/bin/env bash
# Converts the source images in the repo's images/ folder into public/images/.
# Run once per new image set and commit the outputs; the build doesn't depend on it.
#
#   bash scripts/import-images.sh                 # fails if a source image is missing
#   bash scripts/import-images.sh --placeholders  # fills a missing image from a similar one
#
# Needs macOS `sips`.
set -euo pipefail

cd "$(dirname "$0")/.."
SRC=../images
OUT=public/images
QUALITY=75

placeholders=false
[[ "${1:-}" == "--placeholders" ]] && placeholders=true

# source in images/ | output in public/images/ | max width | placeholder source
IMAGES=(
  "landing.png|hero.jpg|2400|"
  "dest-hurghada.png|destinations/hurghada.jpg|1600|"
  "dest-el-gouna.png|destinations/el-gouna.jpg|1600|"
  "dest-giftun.png|destinations/giftun.jpg|1600|"
  "dest-orange-bay.png|destinations/orange-bay.jpg|1600|dest-giftun.png"
  "boat-sea-breeze.png|boats/sea-breeze.jpg|1600|"
  "boat-nour.png|boats/nour.jpg|1600|"
  "boat-captain-adel.png|boats/captain-adel.jpg|1600|boat-sea-breeze.png"
  "boat-blue-lagoon.png|boats/blue-lagoon.jpg|1600|boat-nour.png"
  "boat-gouna-star.png|boats/gouna-star.jpg|1600|boat-sea-breeze.png"
  "detail-deck.png|details/deck.jpg|1600|detail-sundeck.png"
  "detail-fishing.png|details/fishing.jpg|1600|"
  "detail-snorkel.png|details/snorkel.jpg|1600|"
  "detail-sundeck.png|details/sundeck.jpg|1600|"
  "detail-lunch.png|details/lunch.jpg|1600|detail-snorkel.png"
  "detail-safety.png|details/safety.jpg|1600|detail-fishing.png"
)

missing=()
for entry in "${IMAGES[@]}"; do
  IFS='|' read -r src _ _ fallback <<<"$entry"
  if [[ ! -f "$SRC/$src" ]] && ! { $placeholders && [[ -n "$fallback" && -f "$SRC/$fallback" ]]; }; then
    missing+=("$src")
  fi
done
if [[ ! -f "$SRC/logo-white.png" && ! -f "$SRC/logo-white.svg" ]]; then missing+=("logo-white.png"); fi
if ((${#missing[@]})); then
  echo "Missing in images/:" >&2
  printf '  %s\n' "${missing[@]}" >&2
  exit 1
fi

mkdir -p "$OUT/destinations" "$OUT/boats" "$OUT/details"

for entry in "${IMAGES[@]}"; do
  IFS='|' read -r src out max fallback <<<"$entry"
  if [[ ! -f "$SRC/$src" ]]; then
    echo "placeholder: $out from $fallback (add images/$src and re-run)" >&2
    src=$fallback
  fi
  width=$(sips -g pixelWidth "$SRC/$src" | awk '/pixelWidth/ {print $2}')
  resize=()
  ((width > max)) && resize=(--resampleWidth "$max")
  sips -s format jpeg -s formatOptions "$QUALITY" "${resize[@]+"${resize[@]}"}" "$SRC/$src" --out "$OUT/$out" >/dev/null
done

if [[ -f "$SRC/logo-white.svg" ]]; then
  cp "$SRC/logo-white.svg" "$OUT/logo-white.svg"
else
  sips --resampleWidth 600 "$SRC/logo-white.png" --out "$OUT/logo-white.png" >/dev/null
fi

echo "Images written to $OUT"
