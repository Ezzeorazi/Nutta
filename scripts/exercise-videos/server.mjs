// Sirve `web/` en un puerto libre: el navegador no carga módulos desde file://.
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "web");
const TYPES = {
  ".js": "text/javascript",
  ".html": "text/html",
  ".css": "text/css",
  ".json": "application/json",
  ".woff2": "font/woff2",
};

export function serve() {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      const file = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
      try {
        const body = await readFile(file);
        const type = TYPES[path.extname(file)] ?? "application/octet-stream";
        res.writeHead(200, { "content-type": type }).end(body);
      } catch {
        res.writeHead(404).end();
      }
    });
    server.listen(0, "127.0.0.1", () =>
      resolve({ server, url: `http://127.0.0.1:${server.address().port}` }),
    );
  });
}
