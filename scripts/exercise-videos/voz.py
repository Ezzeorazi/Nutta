"""guiones.json → voz/<ejercicio>_<frase>.wav

SID elige la voz (0 a 9) y SP la velocidad: SID=9 SP=1.08 python3 voz.py [a,b]
"""

import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
import sherpa_onnx
import soundfile as sf

SID, SP = int(os.environ.get("SID", 9)), float(os.environ.get("SP", 1.08))
D = "modelos/tts"


def cargar():
    modelo = sherpa_onnx.OfflineTtsSupertonicModelConfig(
        duration_predictor=f"{D}/duration_predictor.onnx",
        text_encoder=f"{D}/text_encoder.onnx",
        vector_estimator=f"{D}/vector_estimator.onnx",
        vocoder=f"{D}/vocoder.onnx",
        tts_json=f"{D}/tts.json",
        unicode_indexer=f"{D}/unicode_indexer.bin",
        voice_style=f"{D}/voice.bin",
    )
    return sherpa_onnx.OfflineTts(
        sherpa_onnx.OfflineTtsConfig(
            model=sherpa_onnx.OfflineTtsModelConfig(supertonic=modelo, num_threads=2)
        )
    )


def grabar(tarea):
    n, frases = tarea
    tts = cargar()
    for k, texto in frases:
        cfg = sherpa_onnx.GenerationConfig()
        cfg.sid, cfg.speed, cfg.num_steps, cfg.extra = SID, SP, 16, {"lang": "es"}
        audio = tts.generate(texto, cfg)
        w, sr = np.array(audio.samples), audio.sample_rate
        # Sin el silencio de las puntas: los tiempos del video salen de acá.
        nivel = np.convolve(np.abs(w), np.ones(441) / 441, "same")
        i = np.where(nivel > 0.012)[0]
        w = w[max(0, i[0] - int(0.03 * sr)) : i[-1] + int(0.09 * sr)]
        f = int(0.012 * sr)
        w[:f] *= np.linspace(0, 1, f)
        w[-f:] *= np.linspace(1, 0, f)
        w = np.clip(w / np.sqrt((w**2).mean()) * 0.09, -0.98, 0.98)
        sf.write(f"voz/{n}_{k}.wav", w, sr)
    return n


if __name__ == "__main__":
    os.makedirs("voz", exist_ok=True)
    guiones = json.load(open("guiones.json"))
    pedidos = sys.argv[1].split(",") if len(sys.argv) > 1 else list(guiones)
    with ProcessPoolExecutor(3) as ex:
        for n in ex.map(grabar, [(n, guiones[n]["voz"]) for n in pedidos]):
            print("voz", n)
