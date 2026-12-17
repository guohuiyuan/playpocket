import {
  stories,
  roles,
  storyDeck,
  castStory,
  normalizeStory,
} from "../src/stories.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import {
  diceScore,
  coinScore,
  rscScore,
  voteChoices,
  weighted,
} from "../src/rules.ts";
import { fresh, cast, drop, items, imageFor } from "../src/fish.ts";
const pack = (n) => JSON.parse(readFileSync("src/packs/" + n + ".json"));
const data = (n) =>
  JSON.parse(gunzipSync(readFileSync("public/zbp/" + n + ".bin")));
test("Playground scores, vote syntax, weighted boundaries", () => {
  assert.deepEqual(
    [diceScore(1, 6), diceScore(3, 3), diceScore(4, 2)],
    [-20, 0, 8],
  );
  assert.deepEqual(
    [coinScore(4, 4), coinScore(2, 4), coinScore(0, 4)],
    [40, 20, -10],
  );
  for (let i = 0; i < 3; i++)
    assert.deepEqual(
      [rscScore(i, i), rscScore(i, (i + 2) % 3), rscScore(i, (i + 1) % 3)],
      [0, 1, -1],
    );
  assert.deepEqual(voteChoices("猫还是狗还是猫， 狐狸"), ["猫", "狗", "狐狸"]);
  assert.equal(weighted([{ weight: 2 }, { weight: 1 }], 0.8).weight, 1);
  assert.equal(pack("regions").length, 226);
});
test("McFish thresholds, drops, equipment, limited daily casts", () => {
  const s = fresh();
  assert.equal(items.length, 29);
  assert.deepEqual(
    [0, 30, 34, 35, 60].map((n) => drop(s, n, 0)),
    ["海草", "木竿", "诱钓", "鳕鱼", "赛博空气"],
  );
  assert.equal(imageFor("净化书"), "McFish/book.png");
  cast(s, 50);
  assert.equal(s.used, 30);
  assert.equal(s.life, 0);
  s.rod = "三叉戟";
  s.life = 301;
  assert.equal(
    Object.values(cast(s, 50)).reduce((a, b) => a + b, 0),
    60,
  );
  assert.equal(s.used, 50);
  assert.deepEqual(cast(s, 1), {});
  s.date = "2000-1-1";
  s.pet = true;
  s.bag.鳕鱼 = 3;
  cast(s, 1);
  assert.equal(s.used, 1);
  assert.equal(s.life, 281);
});
test("both decks can be paired by name despite missing ID 35", () => {
  const norm = (s) =>
    s.split("(")[0].replace("皇后", "王后").replace("节欲", "节制");
  const deck = pack("tarot");
  assert.equal(new Set(deck.map((x) => x[3])).size, 78);
  assert.deepEqual(
    deck.map((x) => norm(x[0])).sort(),
    pack("another")
      .map((x) => norm(x.name))
      .sort(),
  );
  for (const [k, n] of Object.entries({
    poker: 54,
    pig: 1160,
    fortune: 106,
    themes: 20,
    action: 12,
    question: 31,
  }))
    assert.equal(pack(k).length, n);
});
test("full source dictionaries and compressed data", () => {
  const words = data("word");
  assert.deepEqual(
    words.map((x) => x.map((y) => y.length)),
    [
      [764, 15918],
      [757, 29874],
      [649, 41998],
    ],
  );
  assert.equal(data("jp").length, 739);
  assert.equal(data("dish").length, 220);
  const idioms = data("idiom");
  assert.equal(idioms.length, 22027);
  assert.ok(
    idioms.every((x) => x[0].length === 4 && x[1].split(" ").length === 4),
  );
});

import { idiomHint } from "../src/play.ts";
test("idiom opening clues cover the full dictionary without spelling out answers", () => {
  const rows = data("idiom");
  assert.equal(
    idiomHint(["画蛇添足", "p", "比喻画蛇添足，多此一举。", "", ""]),
    "比喻□□□□，多此一举。",
  );
  assert.equal(
    idiomHint(["画蛇添足", "p", "-", "", "真是画蛇添足！"]),
    "真是□□□□！",
  );
  assert.equal(idiomHint(["画蛇添足", "p", "-", "", "无"]), "完整读音 · p");
  for (const row of rows) {
    const clue = idiomHint(row);
    assert.ok(clue.length > 1 && !clue.includes(row[0]), row[0]);
  }
});

test("story decks use both roles and don't repeat across rounds", () => {
  assert.equal(new Set(roles).size, 24);
  assert.equal(stories.filter((s) => s.group === "原库精选").length, 20);
  const texts = stories.map((s) => s.text);
  assert.equal(new Set(texts).size, 50);
  for (const text of texts) {
    const out = castStory(text, "AAA", "BBB");
    assert.ok(out.includes("AAA") && out.includes("BBB"), text);
    assert.doesNotMatch(out, /<攻>|<受>/);
  }
  for (const last of texts) {
    const deck = storyDeck([...texts, last], last);
    assert.deepEqual(new Set(deck), new Set(texts));
    assert.equal(deck.length, 50);
    assert.notEqual(deck.at(-1), last);
  }
  assert.equal(
    normalizeStory(["A+B 遇见了 A。", "A+B", "A"]),
    "<攻> 遇见了 <受>。",
  );
  assert.equal(
    castStory(normalizeStory(["<攻> ALL <受>", "ALL", "ALL"]), "<受>", "乙"),
    "<受> ALL 乙",
  );
});
