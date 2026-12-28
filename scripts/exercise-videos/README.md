# Generador de los videos de técnica

Hace los videos de ~15 segundos que se ven en la rutina del Gym
(`public/videos/<id>.mp4`, 1080×1920, 30 fps, H.264 + AAC, con su póster
`.webp`). Está aparte de la app: ni el build ni el deploy lo tocan. El circuito de
core es la excepción: un solo video de ~45 segundos con sus cinco movimientos.

```bash
./preparar.sh          # una sola vez: baja la malla, la voz y las dependencias (ocupa ~1 GB)
./hacer.sh             # todos los ejercicios
./hacer.sh banca rueda # solo esos
```

Necesita Node 22, Python 3.11+, `ffmpeg` y Chromium (`npx playwright install
chromium` si no está). No hace falta placa de video: renderiza por CPU, a 1-3
cuadros por segundo, así que un día entero de rutina lleva entre 20 y 40 minutos.

## Cómo se arma

| Paso | Archivo | Qué hace |
| --- | --- | --- |
| Cuerpo | `body.py`, `rig.py`, `piernas.py`, `zapatos.py` | Malla y esqueleto, masa muscular, qué vértices son de cada músculo, y las zapatillas |
| Poses | `lunes.py`, `martes.py`, `miercoles.py`, `jueves.py`, `viernes.py`, `sabado.py`, `core.py` | Un archivo por día y otro del circuito (`comun.py` tiene lo compartido y `ex.py` los junta). Cada ejercicio como una función `pose(p)`: `p=0` y `p=1` son las dos puntas del recorrido |
| Horneado | `bake.py` | Guarda 25 poses intermedias de cada ejercicio (más en los de varios tiempos, como la zancada: `PASOS` en `ex.py`) para que el navegador interpole |
| Voz | `guiones.json`, `voz.py` | Lo que se dice, y su grabación |
| Tiempos | `tiempos.py` | Duración de cada escena según la voz y la cadencia |
| Imagen | `web/` | Escena 3D (`studio.js`, `skin.js`), bancos, barras y poleas (`equipo.js`), textos y cámaras (`guion.js`), ángulos y flechas (`marcas.js`). `video.html` es un ejercicio en cuatro escenas; `circuito.html`, varios movimientos seguidos |
| Cuadros | `render.mjs` | Un JPG por cuadro. Si se corta, retoma donde quedó |
| Sonido y montaje | `audio.py`, `montar.sh` | Mezcla la voz con el pulso de los segundos y arma el mp4 |

Tres controles antes de dar un video por bueno:

- `medir.py` mide sobre el cuerpo lo que afirman los carteles (el ángulo de los
  codos, los 30° de inclinación en fondos, que la barra toque el pecho) y que
  barras y discos no atraviesen el cuerpo, que de atrás no se nota.
- `choque.mjs` busca piezas de las máquinas metidas adentro del cuerpo.
- `oir.py` transcribe el video terminado y lo pone al lado del guion.

Para revisar un cambio sin renderizar todo: `node hoja.mjs banca 1.5,4,8`.

## Agregar un ejercicio

1. La pose en el archivo de su día (y en su `ALL`), y su equipamiento en `GEAR` de `web/equipo.js`.
   Lo que se repite ya está hecho: `bancoRegulable`, `torre` y `manija` para las poleas.
   Los días de pierna van en `CORTO`, en `ex.py`: el short corto deja ver los muslos.
2. Los textos, las cámaras y la cadencia en `web/guion.js`; las marcas en `web/marcas.js`.
3. Lo que dice la voz en `guiones.json`, con el `id` del ejercicio en `src/data/exercises.json`.
   Si el catálogo no lo tiene, va en `src/data/exercises-own.json` y su foto sale de la misma
   escena: `node foto.mjs hiperlateral 0.75 72,8,4.45,0,0.74,-0.03`.
4. `./hacer.sh <ejercicio>` y sumar el `id` a `src/lib/exerciseVideos.ts`.

Las series y repeticiones van **escritas y dichas** en el video, y salen de
`src/lib/plan.ts`. Si el plan cambia, hay que volver a hacer el video. Un ejercicio
tiene un solo video aunque esté en varios días: si las series o las repes no son las
mismas, tiene que decir las de cada día (así están aducción y abducción).

### Un circuito

Varios movimientos en un video van en `CIRCUITO`, en `web/guion.js`: cada paso con su
pose, su cámara y su dosis, más una apertura y un cierre con la lista. En `guiones.json`
lleva una frase por escena, con el nombre de la pose como clave, y cada escena dura lo
que dura su frase. Lo que muestra la app (nombres, dosis y rondas) está en
`src/lib/core.ts`: si cambia ahí, hay que cambiarlo acá y rehacer el video con
`./hacer.sh core`. Las miniaturas salen con `foto.mjs`, dándole el nombre a mano.

## Licencias

- Malla, esqueleto y formas de [MakeHuman](http://www.makehumancommunity.org/)
  (CC0), tomados del paquete `anny`.
- Voz: modelo Supertonic 3 (OpenRAIL-M; el código, MIT), vía `sherpa-onnx`.
- Control de la voz: Whisper small (MIT), vía `faster-whisper`.
- three.js (MIT) y tipografía Geist (OFL).
