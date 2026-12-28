"""node_modules/@3sln → los .onnx de la voz, juntando sus pedazos en base64."""

import base64
import json
import re
import sys

origen, destino = sys.argv[1:3]
indice = open(f"{origen}/donki-lle-voice-multi/voice.js").read()
indice = json.loads(indice[indice.index("{") : indice.rindex("}") + 1])
for nombre, archivo in indice["files"].items():
    datos = b""
    for parte in archivo["parts"]:
        paquete, ruta = re.match(r"@3sln/(.+?)@[\d.]+/(.+)", parte).groups()
        texto = open(f"{origen}/{paquete}/{ruta}").read()
        datos += base64.b64decode(texto[texto.index('"') + 1 : texto.rindex('"')])
    assert len(datos) == archivo["size"], nombre
    open(f"{destino}/{nombre}", "wb").write(datos)
