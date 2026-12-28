// node choque.mjs <ejercicio…> → qué piezas de la máquina atraviesan el cuerpo.
// Las manijas dan ~15 mm porque la mano se cierra alrededor, y una almohadilla
// puede hundirse otro tanto; cualquier otra cosa es un error de la pose.
import { chromium } from "playwright";
import { serve } from "./server.mjs";

const { server, url } = await serve();
const navegador = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
await Promise.all(
  process.argv.slice(2).map(async (n) => {
    const page = await navegador.newPage();
    await page.goto(`${url}/choque.html?n=${n}`);
    await page.waitForFunction(() => window.peor, null, { timeout: 120_000 });
    const lineas = (await page.evaluate(() => window.peor)).map(
      ({ d, p, tipo, medidas, donde }) =>
        `  ${String(Math.round(d * 1000)).padStart(3)} mm · ${tipo} ${medidas.join(" × ")} m · p=${p} en ${donde.join(", ")}`,
    );
    console.log([n, ...lineas].join("\n"));
  }),
);
await navegador.close();
server.close();
