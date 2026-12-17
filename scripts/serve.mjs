import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";
const root = resolve("dist");
createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const p = resolve(
    root,
    "." + url.pathname + (url.pathname.endsWith("/") ? "index.html" : ""),
  );
  try {
    if (!p.startsWith(root + sep)) throw Error();
    const data = await readFile(p);
    res.setHeader(
      "Content-Type",
      {
        ".js": "text/javascript",
        ".html": "text/html",
        ".css": "text/css",
        ".json": "application/json",
        ".svg": "image/svg+xml",
      }[extname(p)] || "application/octet-stream",
    );
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(4173, "127.0.0.1");
