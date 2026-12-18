// Stage only the ten-pull layers, keeping original JPEG/PNG bytes and alpha.
import { openAsBlob, existsSync } from "node:fs";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { BlobReader, ZipReader, Uint8ArrayWriter } from "@zip.js/zip.js";
import { unzipSync } from "fflate";

const names = JSON.parse(await readFile("src/packs/wish.json", "utf8"));
const kinds = new Set(names.map((n) => n.split("/")[2].split("_")[0]));
const files = [
  ...names,
  ...[...kinds].map((n) => "Genshin/" + n + ".png"),
  ...["Three", "Four", "Five"].flatMap((n) => [
    "Genshin/gacha/" + n + "Star.png",
    "Genshin/" + n.toLowerCase() + "_bg.jpg",
  ]),
  "Genshin/bg0.jpg",
  "Genshin/Reply.png",
];
// Some versions of the archive also contain an element with no cards yet.
if (!kinds.has("dendro")) files.push("Genshin/dendro.png");
const sha = "7e71c5c78b13a10f8d86aab69d9d11cf272ffb87136cb51199c3f274cb29b4ba";
async function source() {
  const path =
    process.env.ZBPDATA_ZIP || join(homedir(), "Downloads/zbpdata-main.zip");
  if (existsSync(path)) {
    const outer = new ZipReader(new BlobReader(await openAsBlob(path)), {
      useWebWorkers: false,
    });
    try {
      const entry = (await outer.getEntries()).find((x) =>
        x.filename.endsWith("/Genshin/Genshin.zip"),
      );
      if (!entry || entry.uncompressedSize > 50_000_000)
        throw Error("Invalid Genshin.zip");
      return await entry.getData(new Uint8ArrayWriter(), {
        checkSignature: true,
      });
    } finally {
      await outer.close();
    }
  }
  if (process.env.GITHUB_ACTIONS !== "true") return;
  const url =
    "https://raw.githubusercontent.com/FloatTech/zbpdata/4a77ed75d66709f9109005cd669dc328c5c044c7/Genshin/Genshin.zip";
  const data = execFileSync(
    process.platform === "win32" ? "curl.exe" : "curl",
    [
      "--fail",
      "--silent",
      "--show-error",
      "--location",
      "--max-time",
      "60",
      "--retry",
      "2",
      url,
    ],
    { maxBuffer: 50000000, windowsHide: true },
  );
  if (createHash("sha256").update(data).digest("hex") !== sha)
    throw Error("Genshin.zip checksum mismatch");
  return data;
}

export async function stageWishes(target, archive) {
  const web = target === "dist/web";
  const bytes = archive ?? (await source());
  if (!bytes && web) return; // Standalone source builds can still import the ZIP at runtime.
  if (!bytes) throw Error("Missing zbpdata");
  const layers = unzipSync(bytes, {
    filter: (e) => files.includes(e.name) && e.originalSize < 4000000,
  });
  if (Object.keys(layers).length !== 193 || files.length !== 193)
    throw Error(
      "Incomplete wish artwork: " +
        Object.keys(layers).length +
        "/" +
        files.length,
    );
  const dir = web ? "wishes" : "media";
  await mkdir(join(target, dir), { recursive: true });
  const map = {};
  for (const [i, name] of files.entries()) {
    const path = dir + "/" + i + name.slice(-4);
    await writeFile(join(target, path), layers[name]);
    map[web ? "Genshin/Genshin.zip#" + name : name] = path;
  }
  if (web) {
    const file = join(target, "index.html");
    const html = await readFile(file, "utf8");
    await writeFile(
      file,
      html.replace(
        "</head>",
        "<script>globalThis.pocketImages=" +
          JSON.stringify(map).replaceAll("<", "\\u003c") +
          "</script></head>",
      ),
    );
  } else await writeFile(join(target, "map.json"), JSON.stringify(map));
  console.log("Genshin", target, files.length);
}
