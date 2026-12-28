// node foto.mjs <ejercicio> <p> <azimut,elevación,distancia,x,y,z> [nombre] → public/exercises/<id o nombre>.webp
// La miniatura de un ejercicio propio, que en RepDB no tiene foto (ver src/data/exercises-own.json).
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { serve } from "./server.mjs";

const [ejercicio, p, cam, nombre] = process.argv.slice(2);
// Los movimientos de un circuito no tienen guion propio: llevan el nombre a mano.
const id = nombre ?? JSON.parse(fs.readFileSync("guiones.json", "utf8"))[ejercicio].id;
const { server, url } = await serve();
const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
await page.goto(`${url}/foto.html?n=${ejercicio}&p=${p}&cam=${cam}`);
await page.waitForFunction(() => window.lista, null, { timeout: 60_000 });
fs.mkdirSync("hojas", { recursive: true });
await page.screenshot({ path: `hojas/foto-${ejercicio}.png` });
await browser.close();
server.close();
execFileSync("ffmpeg", [
  ...["-v", "error", "-y", "-i", `hojas/foto-${ejercicio}.png`],
  ...["-vf", "scale=512:-1", "-c:v", "libwebp", "-quality", "82", `../../public/exercises/${id}.webp`],
]);
