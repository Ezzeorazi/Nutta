#!/bin/bash
# ./montar.sh <ejercicio> → public/videos/<id>.mp4 y su póster .webp
set -e
cd "$(dirname "$0")"
n=$1
out=../../public/videos
mkdir -p "$out"
id=$(python3 -c "import json,sys; print(json.load(open('guiones.json'))[sys.argv[1]]['id'])" "$n")

# Volumen en dos pasadas (medir y corregir) a -16 LUFS, lo usual para teléfono.
norma=loudnorm=I=-16:TP=-1.5:LRA=11
medida=$(ffmpeg -hide_banner -nostats -i "audio/$n.wav" -af "$norma:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$medida" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
norma="$norma:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true"

# H.264 + AAC en yuv420p con faststart: lo que reproduce cualquier teléfono, y
# arranca sin haber bajado el archivo entero.
ffmpeg -v error -y -framerate 30 -i "cuadros/$n/%05d.jpg" -i "audio/$n.wav" \
  -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" \
  -af "$norma,aresample=48000" \
  -c:v libx264 -preset slow -crf "${CRF:-22}" -profile:v high -level 4.1 -g 60 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 128k -ac 2 -movflags +faststart -shortest "$out/$id.mp4"
poster=$(python3 -c "import json,sys; print('%05d' % json.load(open('guiones.json'))[sys.argv[1]].get('poster', 150))" "$n")
ffmpeg -v error -y -i "cuadros/$n/$poster.jpg" -vf scale=540:-2 -c:v libwebp -quality 78 "$out/$id.webp"
ls -l "$out/$id.mp4" "$out/$id.webp" | awk '{print $5, $9}'
