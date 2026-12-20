#!/usr/bin/env bash
# Zamienia wideo (np. z Higgsfield) na klatki do kinowej historii przewijanej na stronie.
# Użycie: szablon/klatki.sh wideo.mp4 klienci/<slug>/historia [liczba_klatek]
# Opcjonalnie MOBILE_X=0.65 przesuwa kadr na telefon w poziomie (0 = lewa krawędź, 1 = prawa, domyślnie środek).
# Tworzy folder desktop/ (1600 px szerokości) i mobile/ (720 px szerokości) z plikami frame-0000.webp …
set -euo pipefail
WE="$1"; WY="$2"; N="${3:-120}"
DL=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$WE")
if ! [[ "$DL" =~ ^[0-9.]+$ ]]; then echo "Nie udało się odczytać długości wideo: $WE" >&2; exit 1; fi
FPS=$(python3 -c "print($N/$DL)")
mkdir -p "$WY/desktop" "$WY/mobile"
ffmpeg -loglevel error -y -i "$WE" -vf "fps=$FPS,scale=1600:-2" -frames:v "$N" -c:v libwebp -quality 72 -start_number 0 "$WY/desktop/frame-%04d.webp"
MX="${MOBILE_X:-0.5}"
ffmpeg -loglevel error -y -i "$WE" -vf "fps=$FPS,crop=ih*9/16:ih:(iw-ih*9/16)*$MX:0,scale=720:1280" -frames:v "$N" -c:v libwebp -quality 70 -start_number 0 "$WY/mobile/frame-%04d.webp"
echo "Gotowe: $(ls "$WY/desktop" | wc -l) klatek desktop i $(ls "$WY/mobile" | wc -l) mobile w $WY"
