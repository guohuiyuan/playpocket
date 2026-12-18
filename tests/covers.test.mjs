import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { catalog } from "../src/core.ts";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";

test("every registered plugin has a distinct sticker and local cover", async () => {
  const ids = ["main", ...catalog.map((item) => item.id)];
  const hashes = new Set();
  for (const id of ids) {
    const source = await sharp("artwork/" + id + ".webp").metadata();
    assert.ok(source.hasAlpha, id);
    const cover = await readFile("public/covers/" + id + ".webp");
    const meta = await sharp(cover).metadata();
    assert.deepEqual([meta.width, meta.height], [640, 320], id);
    assert.ok(cover.length < 90000, id);
    hashes.add(createHash("sha256").update(cover).digest("hex"));
  }
  assert.equal(hashes.size, ids.length);
});
