"""Duración de cada escena según la voz ya grabada → web/tiempos.json

Manda la voz: las escenas de texto duran lo que tarda en decirse la frase, y la
del movimiento dura lo que suma la cadencia, con cada número en su segundo.
"""

import json
import os
import subprocess
import sys

import soundfile as sf

GUIONES = json.load(open("guiones.json"))
# Las fases salen del mismo archivo que las muestra, para que no se desfasen.
LEER = "import('./web/guion.js').then((m) => console.log(JSON.stringify([m.VIDEOS, m.CIRCUITO])))"
VIDEOS, CIRCUITO = json.loads(subprocess.check_output(["node", "-e", LEER]))


def dura(n, k):
    info = sf.info(f"voz/{n}_{k}.wav")
    return info.frames / info.samplerate


# Con nombres rehace solo esos: los otros días no tienen por qué estar grabados.
SALIDA = "web/tiempos.json"
tiempos = json.load(open(SALIDA)) if os.path.exists(SALIDA) else {}
for n in sys.argv[1:] or GUIONES:
    guion = GUIONES[n]
    if n in CIRCUITO:
        # Una escena por frase, con aire para que el movimiento se vea entero.
        aire = lambda k: 0.75 if k in ("intro", "fin") else 0.95
        cortes, voz = [0.0], []
        for k, _ in guion["voz"]:
            voz.append((k, round(cortes[-1] + 0.35, 3)))
            cortes.append(round(round((voz[-1][1] + dura(n, k) + aire(k)) * 30) / 30, 4))
        tiempos[n] = dict(escenas=[list(x) for x in zip(cortes, cortes[1:])], voz=voz, ticks=[])
        print(n, cortes[-1], "s", [round(b - a, 1) for a, b in tiempos[n]["escenas"]])
        continue
    dichas = {k for k, _ in guion["voz"]}
    fases = [(f[0], f[3]) for f in VIDEOS[n]["s3"]["fases"]]
    largos = [
        max(2.75, 0.30 + dura(n, "s1") + 0.18),
        max(3.1, 0.20 + dura(n, "s2") + 0.18),
        0.30 + sum(s for _, s in fases) + 0.05,
        max(3.9, 0.12 + dura(n, "s4") + 0.45),
    ]
    # Cortes redondeados a un cuadro entero (30 por segundo).
    cortes = [round(round(sum(largos[:i]) * 30) / 30, 4) for i in range(5)]
    tempo0 = round(cortes[2] + 0.30, 4)
    voz = [("s1", 0.30), ("s2", cortes[1] + 0.20)]
    ticks = []
    t = tempo0
    for k, segundos in fases:
        if k in dichas:
            libre = voz[-1][1] + dura(n, voz[-1][0]) + 0.05
            voz.append((k, round(max(t + 0.03, libre), 3)))
        ticks += [(round(t + i, 3), i == 0) for i in range(segundos)]
        t += segundos
    voz.append(("s4", cortes[3] + 0.12))
    tiempos[n] = dict(
        escenas=[[cortes[i], cortes[i + 1]] for i in range(4)], tempo0=tempo0, voz=voz, ticks=ticks
    )
    pisadas = [a for (a, ta), (_, tb) in zip(voz, voz[1:]) if ta + dura(n, a) > tb + 0.02]
    print(n, cortes[-1], "s", f"— se pisan: {pisadas}" if pisadas else "")
json.dump(tiempos, open(SALIDA, "w"))
