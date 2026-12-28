// node render.mjs <ejercicio> → cuadros/<ejercicio>/00000.jpg…
// Saltea los cuadros que ya están: si se corta, se retoma donde quedó. Después
// de cambiar algo de un video hay que borrar su carpeta de `cuadros/`.
import fs from "node:fs";
import { abrir } from "./pagina.mjs";

const FPS = 30;
const ejercicio = process.argv[2];
const dir = `cuadros/${ejercicio}`;
fs.mkdirSync(dir, { recursive: true });

const { page, duracion, ir, cerrar } = await abrir(ejercicio);
const total = Math.round(duracion * FPS);
for (let i = 0; i < total; i++) {
  const file = `${dir}/${String(i).padStart(5, "0")}.jpg`;
  if (fs.existsSync(file)) continue;
  await ir(i / FPS);
  // Se escribe aparte y se renombra: un corte no deja un cuadro a medias.
  fs.writeFileSync(`${file}.t`, await page.screenshot({ type: "jpeg", quality: 96 }));
  fs.renameSync(`${file}.t`, file);
  if (i % 60 === 0) console.log(ejercicio, `${i}/${total}`);
}
await cerrar();
console.log(ejercicio, "listo");
