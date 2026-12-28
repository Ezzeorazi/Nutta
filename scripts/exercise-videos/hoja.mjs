// node hoja.mjs <ejercicio> 1.5,4,8 → hojas/<ejercicio>.png
// Varios instantes lado a lado, para revisar un cambio sin hacer el video.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { abrir } from "./pagina.mjs";

const [ejercicio, tiempos] = process.argv.slice(2);
fs.mkdirSync("hojas", { recursive: true });
const { page, ir, cerrar } = await abrir(ejercicio);
const fotos = [];
for (const t of tiempos.split(",").map(Number)) {
  const path = `hojas/${ejercicio}-${t}.png`;
  await ir(t);
  await page.screenshot({ path });
  fotos.push(path);
}
await cerrar();
const chicas = fotos.map((_, i) => `[${i}]scale=450:-1[a${i}]`).join(";");
const juntas = fotos.map((_, i) => `[a${i}]`).join("") + `hstack=inputs=${fotos.length}`;
const filtro = fotos.length > 1 ? `${chicas};${juntas}` : "scale=450:-1";
execFileSync("ffmpeg", [
  ...["-v", "error", "-y"],
  ...fotos.flatMap((f) => ["-i", f]),
  ...["-filter_complex", filtro, `hojas/${ejercicio}.png`],
]);
fotos.forEach((f) => fs.rmSync(f));
