import { build } from "vite";
import { readFile, writeFile, readdir, mkdir } from "node:fs/promises";
import { zipSync } from "fflate";
const json = async (path) => JSON.parse(await readFile(path, "utf8"));
const defaults = await json("public/plugins.json");
await mkdir("dist", { recursive: true });
for (const channel of ["web", "bilibili", "douyin"]) {
  const outDir = "dist/" + channel;
  await build({ mode: channel, build: { outDir, emptyOutDir: true } });
  await writeFile(outDir + "/LICENSE.txt", await readFile("LICENSE"));
  if (channel === "web") continue;
  const overrides = await json("config/" + channel + ".json");
  const conf = {
    ...defaults,
    ...overrides,
    disabled: [
      ...new Set([
        ...(defaults.disabled ?? []),
        ...(overrides.disabled ?? []),
        "photo",
        "text",
        "words",
        "poster",
      ]),
    ],
  };
  await writeFile(outDir + "/plugins.json", JSON.stringify(conf));
  const files = {};
  for (const f of await readdir(outDir, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (f.isFile()) {
      const path = f.parentPath + "/" + f.name;
      const key = (await import("node:path"))
        .relative(outDir, path)
        .replaceAll("\\", "/");
      files[key] = new Uint8Array(await readFile(path));
    }
  }
  if (!files["index.html"] || files["index.html"].length > 1000000)
    throw Error("Bad entry");
  await writeFile("dist/" + channel + ".zip", zipSync(files));
}
