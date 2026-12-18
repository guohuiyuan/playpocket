import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { fortuneGlyphs, drawFortune } from "../src/fortune.ts";

const cards = JSON.parse(readFileSync("src/packs/fortune.json", "utf8"));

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
