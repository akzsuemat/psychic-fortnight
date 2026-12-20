#!/usr/bin/env bash
# Zamienia wideo (np. z Higgsfield) na klatki do kinowej historii przewijanej na stronie.
# Użycie: szablon/klatki.sh wideo.mp4 klienci/<slug>/historia [liczba_klatek]
# Tworzy folder desktop/ (1600 px szerokości) i mobile/ (720 px szerokości) z plikami frame-0000.webp …
set -euo pipefail
WE="$1"; WY="$2"; N="${3:-120}"
DL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$WE")
FPS=$(python3 -c "print($N/$DL)")
mkdir -p "$WY/desktop" "$WY/mobile"
ffmpeg -loglevel error -y -i "$WE" -vf "fps=$FPS,scale=1600:-2" -frames:v "$N" -c:v libwebp -quality 72 -start_number 0 "$WY/desktop/frame-%04d.webp"
ffmpeg -loglevel error -y -i "$WE" -vf "fps=$FPS,scale=-2:1280,crop=720:1280" -frames:v "$N" -c:v libwebp -quality 70 -start_number 0 "$WY/mobile/frame-%04d.webp"
echo "Gotowe: $(ls "$WY/desktop" | wc -l) klatek w $WY (desktop i mobile)"
