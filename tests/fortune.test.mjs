import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {
  fortuneGlyphs,
  drawFortune,
  inkPath,
  paintInk,
} from "../src/fortune.ts";
import sharp from "sharp";
import { createHash } from "node:crypto";

const cards = JSON.parse(readFileSync("src/packs/fortune.json", "utf8"));

test("every fortune matches its original sakura title and body layer", async () => {
  const digest = createHash("sha256");
  for (const [index, card] of cards.entries()) {
    const bytes = readFileSync("public/" + inkPath(index));
    digest.update(JSON.stringify(card)).update(bytes);
    const { data, info } = await sharp(bytes)
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.deepEqual([info.width, info.height, info.channels], [180, 380, 4]);
    let white = 0,
      black = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (!data[i + 3]) continue;
      const x = (i / 4) % 180,
        y = Math.floor(i / 720);
      assert(x > 0 && x < 179 && y > 0 && y < 379);
      if (y < 70 && data[i] > 220) white++;
      if (y > 108 && data[i] < 35) black++;
    }
    assert(white > 60 && black > 100, card.content);
  }
  assert.equal(
    digest.digest("hex"),
    "e128fd72c7a22952e8fd0bf632d2df60fe82a91a828cbac2f17f966456ec47e2",
  );
  const ink = {};
  paintInk(
    {
      drawImage(...args) {
        assert.deepEqual(args, [ink, 0, 0, 180, 380, 65, 110, 90, 190]);
      },
    },
    ink,
    40,
    80,
    240,
  );
});

test("all fortune titles and characters stay within the original red and white fields", () => {
  for (const card of cards) {
    const marks = [];
    const ctx = {
      save() {},
      restore() {},
      fillText(t, x, y) {
        marks.push({ t, x, y, color: this.fillStyle });
      },
    };
    drawFortune(ctx, card, 40, 80, 240);
    assert.deepEqual(marks.shift(), {
      t: card.title,
      x: 110,
      y: 129.5,
      color: "#fff",
    });
    assert.equal(marks.map((m) => m.t).join(""), card.content);
    for (const { x, y, color } of marks) {
      assert.equal(color, "#111");
      assert((x - 40) * 2 > 72 && (x - 40) * 2 < 206);
      assert((y - 80) * 2 >= 175 && (y - 80) * 2 <= 426);
    }
  }
});

test("fortune columns read right to left, balanced and staggered for two columns", () => {
  const g = fortuneGlyphs("甲乙丙丁戊己庚辛壬癸子");
  assert.equal(g[0].x, g[5].x);
  assert(g[0].x > g[6].x);
  assert(g[0].y < g[6].y);
  assert.equal(g.at(-1).y, 425);
  const long = fortuneGlyphs("一二三四五六七八九一二三四五六七八九末");
  assert(long[0].x > long[9].x && long[9].x > long[18].x);
  assert.equal(long[18].y, 301);
});
