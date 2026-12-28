#!/bin/bash
# Baja lo que hace falta para generar los videos (ocupa ~1 GB; una sola vez).
set -e
cd "$(dirname "$0")"
npm install --no-audit --no-fund
pip install -r requirements.txt
mkdir -p modelos/anny modelos/tts modelos/asr web/fonts

# Cuerpo: la malla y el esqueleto de MakeHuman (CC0), que vienen en `anny`.
pip download anny==0.6.2 --no-deps -d modelos
unzip -q -o modelos/anny-*.whl 'anny/data/mpfb2/*' -d modelos/anny

# Voz: el modelo viene partido en pedazos en base64 dentro de tres paquetes.
python3 desarmar_voz.py node_modules/@3sln modelos/tts

# Oído: el reconocedor con el que se controla que la voz se entienda.
S=node_modules/@skillninja/shortmovie-telop-model-p
cp ${S}0/*.json modelos/asr/
cat ${S}0/model.bin.part0 ${S}1/model.bin.part1 ${S}2/model.bin.part2 ${S}3/model.bin.part3 > modelos/asr/model.bin

ln -sfn ../node_modules/three web/three
cp node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2 web/fonts/
echo "Listo. Ahora: ./hacer.sh"
