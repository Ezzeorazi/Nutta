"""Voz + pulso de la cadencia → audio/<n>.wav (48 kHz)"""

import json, sys, os, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt

SR = 48000
T = json.load(open("web/tiempos.json"))
os.makedirs("audio", exist_ok=True)


def tic(primero):
    # Dos maderitas: la aguda marca el cambio de fase, la grave los segundos.
    f, g = (1180, 0.17) if primero else (760, 0.09)
    t = np.arange(int(0.09 * SR)) / SR
    return g * np.sin(2 * np.pi * f * t) * np.exp(-t * 62) * np.minimum(1, t / 0.0015)


hp = butter(2, 75, "high", fs=SR, output="sos")
for n in sys.argv[1:] or T:
    e = T[n]
    w = np.zeros(int(round(e["escenas"][-1][1] * SR)))
    for k, t in e["voz"]:
        x, sr = sf.read(f"voz/{n}_{k}.wav")
        x = sosfilt(hp, resample_poly(x, SR // 300, sr // 300))
        # cada frase al mismo nivel: el "¡Empujá!" no tiene que tapar al resto
        a = np.abs(x)
        x = x * (0.105 / np.sqrt((x[a > 0.02] ** 2).mean()))
        i = int(t * SR)
        x = x[: len(w) - i]
        w[i : i + len(x)] += x
    for t, p in e["ticks"]:
        c = tic(p)
        i = int(t * SR)
        w[i : i + len(c)] += c
    f = int(0.25 * SR)
    w[-f:] *= np.linspace(1, 0, f)
    pk = np.abs(w).max()
    sf.write(f"audio/{n}.wav", np.tanh(w * 1.15) / 1.15 if pk > 0.8 else w, SR, subtype="PCM_16")
    print(n, round(len(w) / SR, 2), "pico", round(pk, 2))
