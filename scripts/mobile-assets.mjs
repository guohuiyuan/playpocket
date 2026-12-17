// Read only the selected entries. Do not extract source filenames onto disk.
import { openAsBlob } from "node:fs";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { BlobReader, ZipReader, Uint8ArrayWriter } from "@zip.js/zip.js";
import sharp from "sharp";
const zip =
  process.env.ZBPDATA_ZIP || join(homedir(), "Downloads/zbpdata-main.zip");
const root = "dist/mobile-media";
const json = async (n) =>
  JSON.parse(await readFile("src/packs/" + n + ".json", "utf8"));
const archive = async (blob) => {
  const r = new ZipReader(new BlobReader(blob), { useWebWorkers: false });
  const map = new Map(
    (await r.getEntries())
      .filter((t) => !t.directory)
      .map((t) => [t.filename.replace(/^zbp(?:data|wife)-[^/]+\//, ""), t]),
  );
  return {
    names: [...map.keys()],
    read: async (k) => {
      const e = map.get(k);
      if (!e || e.uncompressedSize > 64 * 1024 * 1024)
        throw Error("Missing or oversized " + k);
      return Buffer.from(
        await e.getData(new Uint8ArrayWriter(), { checkSignature: true }),
      );
    },
  };
};
const z = await archive(await openAsBlob(zip));
sharp.cache(false);
sharp.concurrency(2);
async function pack(id, jobs, quality = 79, max = 760) {
  const dir = root + "/" + id;
  await mkdir(dir + "/media", { recursive: true });
  const map = {};
  if (new Set(jobs.map((j) => j.key)).size !== jobs.length)
    throw Error("duplicate key");
  let total = 0,
    index = 0;
  async function worker() {
    while (index < jobs.length) {
      const i = index++,
        job = jobs[i];
      const raw = await (job.source || z).read(job.name || job.key);
      let pic = sharp(raw, { failOn: "error" });
      const { width: w, height: h, pages, delay } = await pic.metadata();
      let frames = 1,
        columns = 1,
        period = 0;
      if (job.mosaic)
        pic = pic.resize(24, 24, { fit: "cover", position: "north" });
      else if (job.face) {
        const top = Math.max(0, Math.round(0.39 * h - w / 2));
        pic = pic.extract({ top, left: 0, width: w, height: w }).resize(24, 24);
      } else if (pages > 1 && raw.subarray(0, 3).toString() === "GIF") {
        // Keep motion on hosts without animated image decoding. A bounded atlas fits mobile GPUs.
        frames = Math.min(pages, 16);
        columns = Math.ceil(Math.sqrt(frames));
        const side = Math.min(180, Math.floor(max / 3));
        const composite = [];
        for (let j = 0; j < frames; j++) {
          const frame = await sharp(raw, {
            page: Math.floor((j * pages) / frames),
          })
            .resize(side, side, { fit: "contain", background: "#ffffff" })
            .png()
            .toBuffer();
          composite.push({
            input: frame,
            left: (j % columns) * side,
            top: Math.floor(j / columns) * side,
          });
        }
        period = Math.max(
          75,
          Math.round(
            (delay?.reduce((a, b) => a + b, 0) || pages * 100) / frames,
          ),
        );
        pic = sharp({
          create: {
            width: side * columns,
            height: side * Math.ceil(frames / columns),
            channels: 3,
            background: "#fff",
          },
        }).composite(composite);
      } else
        pic = pic
          .rotate()
          .resize({
            width: job.size || max,
            height: job.size || max,
            fit: "inside",
            withoutEnlargement: true,
          });
      const path = "media/" + i + (job.png ? ".png" : ".jpg");
      const buf = await (
        job.png
          ? pic.png({ palette: true, effort: 4 })
          : pic
              .flatten({ background: "#fff" })
              .jpeg({ quality, mozjpeg: false })
      ).toBuffer();
      await writeFile(dir + "/" + path, buf);
      total += buf.length;
      map[job.key] = frames > 1 ? { path, frames, columns, period } : path;
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  console.log(id, jobs.length, quality, max, total);
  if (total > 46000000) {
    if (quality <= 42) throw Error("Cannot meet budget for " + id);
    return pack(id, jobs, quality - 9, Math.round(max * 0.78));
  }
  const result = Object.fromEntries(jobs.map((j) => [j.key, map[j.key]]));
  await writeFile(dir + "/map.json", JSON.stringify(result));
}
const rawWish = await archive(new Blob([await z.read("Genshin/Genshin.zip")]));
const wishes = await json("wish");
const items = (await json("fish")).物品;
const fish = new Set(
  items.map(
    (x) =>
      "McFish/" +
      (["净化书", "宝藏诅咒", "海之眷顾", "诱钓"].includes(x.名称)
        ? "book"
        : x.名称) +
      ".png",
  ),
);
await pack("main", [
  ...Array.from(fish, (key) => ({ key, size: 176, png: true })),
  ...(await json("poker")).map((n) => ({ key: "Poker/" + n, size: 540 })),
]);
const gallery = await archive(
  await openAsBlob(
    process.env.ZBPWIFE_ZIP || join(homedir(), "Downloads/zbpwife-main.zip"),
  ),
);
const wife = (await json("wives")).map((name) => ({
  key: "wives/" + name,
  source: gallery,
}));
await pack("wife", wife, 84, 960);
await pack("guess", [
  ...wife.map((j) => ({ ...j, mosaic: true, png: true })),
  ...wishes
    .filter((n) => /^Genshin\/(four|five)\//.test(n))
    .map((key) => ({ key, source: rawWish, face: true, png: true })),
]);
await pack(
  "genshin",
  wishes.map((key) => ({ key, source: rawWish, png: true, size: 860 })),
);
await pack(
  "tarot",
  (await json("tarot")).flatMap((a) =>
    ["", "Reverse/"].map((k) => ({ key: "Tarot/" + k + a[3] })),
  ),
  87,
  1024,
);
const themes = [];
for (const key of await json("themes")) {
  const source = await archive(new Blob([await z.read(key)]));
  const names = source.names.filter(
    (n) => !n.includes("__MACOSX") && /\.(png|gif|jpe?g|webp)$/i.test(n),
  );
  if (!names.length) throw Error(key);
  names.forEach((name, i) => themes.push({ source, name, key: key + "#" + i }));
}
await pack("today", themes, 74, 560);
await pack(
  "pig",
  (await json("pig")).map((x) => ({ key: "Pig/assets/" + x.filename })),
  73,
  460,
);
