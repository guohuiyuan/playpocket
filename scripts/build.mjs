import { build } from "vite";
import { readFile, writeFile, readdir, mkdir } from "node:fs/promises";
import { zipSync } from "fflate";
import { stageWishes } from "./wish-assets.mjs";
const json = async (path) => JSON.parse(await readFile(path, "utf8"));
const defaults = await json("public/plugins.json");
await mkdir("dist", { recursive: true });
for (const channel of ["web", "bilibili", "douyin"]) {
  const outDir = "dist/" + channel;
  await build({
    mode: channel,
    build: { outDir, emptyOutDir: true },
    plugins:
      channel === "web"
        ? []
        : [
            {
              name: "exclude-web-database",
              enforce: "post",
              generateBundle(_, bundle) {
                // Vite emits the ?url asset before the channel-specific import is removed.
                for (const file of Object.keys(bundle)) {
                  if (!/^assets\/sql-wasm-.*\.wasm$/.test(file)) continue;
                  if (
                    Object.values(bundle).some(
                      (v) => v.type === "chunk" && v.code.includes(file),
                    )
                  )
                    throw Error("Unexpected database import: " + file);
                  delete bundle[file];
                }
              },
            },
          ],
  });
  await writeFile(outDir + "/LICENSE.txt", await readFile("LICENSE"));
  if (channel === "web") {
    await stageWishes(outDir);
    continue;
  }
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
