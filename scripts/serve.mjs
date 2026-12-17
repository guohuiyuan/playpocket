import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";
import { createReadStream, statSync } from "node:fs";
import { homedir } from "node:os";
const local = process.argv[2] === "--pack";
const pack = local
  ? process.argv[3] || resolve(homedir(), "Downloads/zbpdata-main.zip")
  : null;
const size = pack ? statSync(pack).size : 0;
const port = local ? 4174 : 4173;
const root = resolve("dist");
createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (pack && url.pathname === "/web/original.zip") {
    if (
      req.headers.host !== "127.0.0.1:" + port ||
      (req.headers.origin && req.headers.origin !== "http://127.0.0.1:" + port)
    ) {
      res.writeHead(403).end();
      return;
    }
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
    const start = range
      ? range[1]
        ? Number(range[1])
        : Math.max(0, size - Number(range[2]))
      : 0;
    const end =
      range?.[1] && range[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
    if (end < start) {
      res.writeHead(416).end();
      return;
    }
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Content-Length", end - start + 1);
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    if (range) {
      res.statusCode = 206;
      res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + size);
    }
    if (req.method === "HEAD") res.end();
    else
      createReadStream(pack, { start, end })
        .on("error", () => res.destroy())
        .pipe(res);
    return;
  }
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
        ".wasm": "application/wasm",
        ".svg": "image/svg+xml",
        ".jpg": "image/jpeg",
        ".png": "image/png",
        ".webp": "image/webp",
      }[extname(p)] || "application/octet-stream",
    );
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(port, "127.0.0.1", () =>
  console.log("http://127.0.0.1:" + port + "/web/" + (local ? "?local=1" : "")),
);
