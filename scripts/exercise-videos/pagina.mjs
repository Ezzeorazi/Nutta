// Abre la página de un ejercicio (o de un circuito), lista para saltar a cualquier segundo.
import { chromium } from "playwright";
import { serve } from "./server.mjs";
import { CIRCUITO } from "./web/guion.js";

export async function abrir(ejercicio) {
  const { server, url } = await serve();
  // SwiftShader: WebGL por CPU, así anda en una máquina sin placa de video.
  const browser = await chromium.launch({
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
    ],
  });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on("pageerror", (e) => {
    console.error("ERROR", e.message);
    process.exit(1);
  });
  const html = ejercicio in CIRCUITO ? "circuito" : "video";
  await page.goto(`${url}/${html}.html?n=${ejercicio}`);
  await page.waitForFunction(() => window.done, null, { timeout: 60000 });
  return {
    page,
    duracion: await page.evaluate(() => window.D),
    ir: (t) => page.evaluate((s) => window.seek(s), t),
    cerrar: async () => {
      await browser.close();
      server.close();
    },
  };
}
