"""Transcribe los videos terminados y los compara con el guion.

Es el control de que la voz se entiende: si el reconocedor oye otra cosa, hay
que reescribir la frase en guiones.json.
"""

import json
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

modelo = WhisperModel("modelos/asr", device="cpu", compute_type="int8")
guiones = json.load(open("guiones.json"))
for n in sys.argv[1:] or guiones:
    video = f"../../public/videos/{guiones[n]['id']}.mp4"
    cmd = ["ffmpeg", "-v", "error", "-i", video, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"]
    audio = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, "f4")
    partes, _ = modelo.transcribe(audio, language="es", beam_size=3)
    print("GUION", n, "|", " ".join(t for _, t in guiones[n]["voz"]))
    print("OÍDO ", n, "|", " ".join(p.text.strip() for p in partes), "\n")
