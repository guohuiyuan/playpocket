import {
  readFile,
  writeFile,
  mkdir,
  cp,
  readdir,
  copyFile,
  rm,
  mkdtemp,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, relative } from "node:path";
import { build } from "esbuild";
import { build as viteBuild } from "vite";
import { parse } from "vue/compiler-sfc";
import { entries } from "../src/catalog.ts";
import { execFileSync } from "node:child_process";
import { zipSync } from "fflate";
import sharp from "sharp";
import { createHash } from "node:crypto";
import { resolveItems } from "../src/core.ts";

const output = "dist/releases";

// In the collection, restricted is always true. Drop the web-only branches
// before Vue hoists file inputs and other controls into the offline bundle.
function collectionTemplate(source, id) {
  if (!id.endsWith(".vue") || !source.includes("restricted")) return;
  const root = parse(source, { filename: id }).descriptor.template?.ast;
  if (!root) return;
  const edits = [];
  const directive = (node, name) =>
    node?.props?.find((p) => p.rawName === "v-" + name);
  function visit(parent) {
    const children = parent.children.filter((n) => n.tag);
    for (let i = 0; i < children.length; i++) {
      const node = children[i];
      const test = directive(node, "if")?.exp?.content.trim();
      const next = children[i + 1];
      const otherwise = directive(next, "else");
      if (test === "!restricted" || node.tag === "Pack") {
        edits.push([node.loc, ""]);
        if (otherwise) edits.push([otherwise.loc, 'v-if="true"']);
      } else if (test === "restricted" && otherwise) {
        edits.push([next.loc, ""]);
        i++;
      } else {
        visit(node);
      }
    }
  }
  visit(root);
  for (const [loc, replacement] of edits.sort(
    ([a], [b]) => b.start.offset - a.start.offset,
  )) {
    source =
      source.slice(0, loc.start.offset) +
      replacement +
      source.slice(loc.end.offset);
  }
  return source;
}
const read = async (p) => JSON.parse(await readFile(p, "utf8"));
const records = (n) => read("src/packs/" + n + ".json");
const sets = {
  main: "玩点啥",
  wife: "今日老婆 · Wife",
  guess: "看图猜角色",
  pig: "猪猪表情",
  today: "每日一签",
  tarot: "灵感牌阵",
  genshin: "原神抽卡模拟",
};
const symbols = {
  emojimix: "☺",
  moyucalendar: "月",
  shindan: "✧",
  hyaku: "歌",
  fishing: "≈",
  idiom: "成",
  pitch: "♫",
  cybercat: "猫",
  mcfish: "鱼",
  dish: "食",
  word: "Aa",
  wheel: "◎",
  life: "✿",
  emoji: "谜",
  memory: "♣",
  jp: "あ",
  ac: "❄",
  poker: "♠",
  time: "◷",
  music: "♪",
  sleep: "☾",
};
// Preserve the other already submitted archives when revising one Bilibili Toy.
const biliOnly = process.env.POCKET_REVISE_BILI;
const revise = biliOnly || process.env.POCKET_REVISE_GAME;
if (revise && !Object.hasOwn(sets, revise)) throw Error("Unknown Toy");
const results = revise
  ? (await read(output + "/manifest.json")).filter(
      (r) =>
        !r.name.endsWith("/" + revise + ".zip") ||
        (biliOnly && !r.name.startsWith("bilibili/")),
    )
  : [];
const excluded = new Set(["wives/[宝可梦]沙奈朵.jpeg"]);
async function packZip(dir, id, platform, count, omit = new Set()) {
  const entries = {};
  for (const f of await readdir(dir, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!f.isFile()) continue;
    const src = join(f.parentPath, f.name);
    const key = relative(dir, src).replaceAll("\\", "/");
    if (omit.has(key)) continue;
    entries[key] = new Uint8Array(await readFile(src));
  }
  if (!entries["index.html"] || entries["index.html"].length > 1000000)
    throw Error("Bad entry");
  const zip = zipSync(entries, { level: 6 });
  if (
    zip.length >= 50000000 ||
    Object.values(entries).reduce((n, x) => n + x.length, 0) >
      256 * 1024 ** 2 ||
    Object.keys(entries).length > 10000
  )
    throw Error("Budget exceeded: " + id);
  const name = platform + "/" + id + ".zip";
  const file = join(output, name);
  await mkdir(join(output, platform), { recursive: true });
  await writeFile(file, zip);
  results.push({
    name,
    title: sets[id],
    assets: count,
    bytes: zip.length,
    sha256: createHash("sha256").update(zip).digest("hex"),
  });
  console.log(name, zip.length);
}
const mp3 = (source, seconds, dest) =>
  execFileSync(
    process.env.FFMPEG || "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-f",
      "lavfi",
      "-i",
      source,
      "-t",
      seconds,
      "-ac",
      "1",
      "-b:a",
      "64k",
      dest,
    ],
    { windowsHide: true },
  );
const tones = [262, 294, 330, 349, 392, 440, 494, 523];
const temp = await mkdtemp(join(tmpdir(), "pocket-mobile-"));
try {
  for (const [id, title] of Object.entries(sets)) {
    if (revise && revise !== id) continue;
    const main = id === "main";
    const kit = "dist/mobile-media/" + id;
    const sources = new Map();
    let media;
    if (id === "guess") {
      // Draw the mosaic at runtime and reuse the same full illustration for the reveal.
      media = {};
      for (const lib of ["wife", "genshin"]) {
        const root = "dist/mobile-media/" + lib;
        for (const [key, asset] of Object.entries(
          await read(root + "/map.json"),
        )) {
          if (lib === "genshin" && !/^Genshin\/(four|five)\//.test(key))
            continue;
          if (!/^media\/\d+\.(jpg|png)$/.test(asset)) throw Error("Bad image");
          const file =
            "media/" + sources.size + asset.slice(asset.lastIndexOf("."));
          sources.set(file, join(root, asset));
          media[key] = file;
        }
      }
    } else media = await read(kit + "/map.json");
    const count = Object.keys(media).length;
    const expected = {
      main: 80,
      wife: 516,
      guess: 564,
      pig: 1160,
      today: 843,
      tarot: 156,
      genshin: 173,
    };
    if (count !== expected[id]) throw Error("Incomplete " + id + " assets");
    const src = join(temp, id);
    await mkdir(join(src, "media"), { recursive: true });
    for (const val of Object.values(media)) {
      const p = val.path || val;
      if (!/^media\/\d+\.(jpg|png)$/.test(p)) throw Error("Invalid media path");
      await copyFile(sources.get(p) ?? join(kit, p), join(src, p));
    }
    for (const f of ["LICENSE.txt", "THIRD_PARTY_NOTICES.txt"])
      await copyFile("dist/web/" + f, join(src, f));
    const pack =
      id === "today"
        ? { items: await records("fortune"), themes: await records("themes") }
        : id === "tarot"
          ? { items: await records("tarot"), spreads: await records("spreads") }
          : id === "pig"
            ? { items: await records("pig") }
            : {};
    if (id === "today") {
      await mkdir(join(src, "fortune"));
      for (const i of pack.items.keys()) {
        const file = "fortune/" + i + ".png";
        await copyFile(join("public", file), join(src, file));
      }
    }
    const conf = await read("dist/douyin/plugins.json");
    const catalogue = main
      ? resolveItems(conf)
          .filter((v) => v.id in symbols)
          .map((x) => ({ ...x, symbol: symbols[x.id] }))
      : [];
    if (main) {
      await cp("public/hyaku", join(src, "hyaku"), { recursive: true });
      await cp("public/mix", join(src, "mix"), { recursive: true });
      await sharp("public/spring-mobile.webp")
        .resize(750)
        .jpeg()
        .toFile(join(src, "spring.jpg"));
      await sharp("public/pixel-lake.svg", { density: 200 })
        .resize(580)
        .png()
        .toFile(join(src, "lake.png"));
      await mkdir(join(src, "icons"));
      for (const { id } of catalogue) {
        await sharp("public/covers/" + id + ".webp")
          .resize(300)
          .png({ palette: true })
          .toFile(join(src, "icons", id + ".png"));
      }
      await mkdir(join(src, "audio"));
      tones.forEach((freq, i) =>
        mp3("sine=frequency=" + freq, "0.48", join(src, "audio", i + ".mp3")),
      );
      mp3(
        "anoisesrc=color=pink:amplitude=0.15",
        "3",
        join(src, "audio/wind.mp3"),
      );
      const b = join(temp, "bili-main");
      // The store collection ships only the games in its menu. The preview and
      // website keep their configurable registries, including standalone games.
      const settings = await read("dist/bilibili/plugins.json");
      const enabled = resolveItems(settings)
        .map((x) => x.id)
        .filter((id) => Object.hasOwn(symbols, id));
      const selected = entries.filter(([id]) => enabled.includes(id));
      const modules = [...new Set(selected.map((row) => row[4]))].map(
        (name) => {
          const file = JSON.stringify("./games/" + name + ".vue");
          return file + ":()=>import(" + file + ")";
        },
      );
      const poems = (await records("poems")).map(({ image, ...poem }) => poem);
      await viteBuild({
        mode: "bilibili",
        logLevel: "error",
        build: { outDir: b, emptyOutDir: false, copyPublicDir: false },
        plugins: [
          {
            name: "store-collection",
            enforce: "pre",
            transform: collectionTemplate,
            load(id) {
              // Artwork is local. Keep the attribution in THIRD_PARTY_NOTICES.txt.
              if (id.endsWith("/src/packs/poems.json"))
                return JSON.stringify(poems);
              if (id.endsWith("/src/catalog.ts"))
                return "export const entries=" + JSON.stringify(selected);
              if (id.endsWith("/src/registry.ts"))
                return "export const modules={" + modules.join(",") + "}";
            },
          },
        ],
      });
      for (const file of [
        "LICENSE.txt",
        "THIRD_PARTY_NOTICES.txt",
        "icon.svg",
        "spring-mobile.webp",
        "spring.webp",
        "pixel-lake.svg",
        "lake.svg",
        "mix",
        "hyaku",
        "zbp",
      ]) {
        await cp(join("dist/bilibili", file), join(b, file), {
          recursive: true,
          filter: (f) => !f.endsWith("symbols.bin"),
        });
      }
      await mkdir(join(b, "covers"));
      for (const id of enabled)
        await copyFile(
          "public/covers/" + id + ".webp",
          join(b, "covers", id + ".webp"),
        );
      await writeFile(
        join(b, "plugins.json"),
        JSON.stringify({
          enabled,
          featured: settings.featured,
          picks: settings.picks.filter((id) => enabled.includes(id)),
        }),
      );
      await cp(join(src, "media"), join(b, "media"), { recursive: true });
      const html = await readFile(join(b, "index.html"), "utf8");
      await writeFile(
        join(b, "index.html"),
        html.replace(
          "</head>",
          "<script>globalThis.pocketImages=" +
            JSON.stringify(media).replaceAll("<", "\\u003c") +
            "</script></head>",
        ),
      );
      await packZip(b, id, "bilibili", count + 310);
    }
    for (const platform of main
      ? ["douyin-canvas"]
      : ["bilibili", "douyin-canvas"]) {
      if (biliOnly && platform !== "bilibili") continue;
      const dir = src;
      if (id === "guess" && platform === "bilibili") {
        // Use the website's native IME-enabled form. Keep this build separate from Canvas.
        const target = join(temp, "bili-guess");
        await viteBuild({
          mode: "bilibili",
          define: { "process.env.NODE_ENV": JSON.stringify("production") },
          publicDir: false,
          logLevel: "error",
          build: {
            outDir: target,
            emptyOutDir: false,
            lib: {
              entry: resolve("canvas/guess.js"),
              name: "Guess",
              formats: ["iife"],
              fileName: () => "guess.js",
              cssFileName: "guess",
            },
            rollupOptions: { output: { inlineDynamicImports: true } },
          },
        });
        await cp(src, target, { recursive: true });
        const included = Object.fromEntries(
          Object.entries(media).filter(([key]) => !excluded.has(key)),
        );
        const encoded = JSON.stringify(included).replaceAll("<", "\\u003c");
        await writeFile(
          join(target, "index.html"),
          `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><title>看图猜角色</title><link rel="stylesheet" href="./guess.css"></head><body><main><header>✿ 看图猜角色<small>PlayPocket</small></header><div id="quiz" class="game"></div></main><script>globalThis.pocketImages=${encoded}</script><script src="./guess.js"></script></body></html>`,
        );
        await packZip(
          target,
          id,
          platform,
          Object.keys(included).length,
          new Set([...excluded].map((k) => media[k])),
        );
        continue;
      }
      const filterGallery = id === "wife" && platform === "bilibili";
      const allowed = Object.fromEntries(
        Object.entries(media).filter(
          ([key]) => !filterGallery || !excluded.has(key),
        ),
      );
      const includedWives = filterGallery
        ? (await records("wives")).filter((file) =>
            Object.hasOwn(allowed, "wives/" + file),
          )
        : null;
      await writeFile(
        join(dir, "index.html"),
        '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="openplay-orientation" content="portrait"><title>' +
          title +
          '</title><style>html,body{margin:0;overflow:hidden;background:#fff5f7}canvas{display:block;width:100vw;height:100vh;touch-action:none}</style></head><body><canvas id="game" aria-label="' +
          title +
          '"></canvas><script type="module" src="main.js"></script></body></html>',
      );
      await build({
        entryPoints: ["canvas/main.js"],
        bundle: true,
        format: "iife",
        minify: true,
        target: "es2020",
        charset: "utf8",
        loader: { ".bin": "binary" },
        outfile: join(dir, "main.js"),
        define: { __BILI__: String(platform === "bilibili") },
        plugins: [
          {
            name: "pocket",
            setup(ctx) {
              if (includedWives)
                ctx.onLoad({ filter: /[\\/]packs[\\/]wives\.json$/ }, () => ({
                  contents: JSON.stringify(includedWives),
                  loader: "json",
                }));
              ctx.onResolve({ filter: /^pocket:game$/ }, () => ({
                path: resolve(
                  main ? "canvas/collection.js" : "canvas/standalone.js",
                ),
              }));
              ctx.onResolve({ filter: /^pocket:config$/ }, () => ({
                path: "config",
                namespace: "pocket",
              }));
              ctx.onLoad({ filter: /.*/, namespace: "pocket" }, () => ({
                contents:
                  "export const " +
                  Object.entries({ catalogue, id, media: allowed, title, pack })
                    .map(([k, v]) => k + "=" + JSON.stringify(v))
                    .join(","),
              }));
            },
          },
        ],
      });
      const omit = new Set(
        Object.keys(media)
          .filter((k) => !Object.hasOwn(allowed, k))
          .map((k) => media[k]),
      );
      await packZip(
        dir,
        id,
        platform,
        Object.keys(allowed).length + (main ? 310 : 0),
        omit,
      );
    }
  }
  await writeFile(output + "/manifest.json", JSON.stringify(results, null, 2));
  await copyFile("scripts/pack-douyin.ps1", join(output, "pack-douyin.ps1"));
} finally {
  await rm(temp, { recursive: true, force: true });
}
