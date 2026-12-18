import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import {
  restore,
  trade,
  limit,
  craft,
  repair,
  rescue,
  gear,
  resetDay,
  cast,
  quote,
  odds,
  cleanse,
  recycle,
  enchant,
  equip,
} from "../src/fish.ts";
import { pool, ten } from "../src/wish.ts";
test("all poem and combination assets resolve", () => {
  const pack = (name) =>
    JSON.parse(readFileSync("src/packs/" + name + ".json"));
  const poems = pack("poems");
  assert.equal(poems.length, 100);
  for (const [i, p] of poems.entries()) {
    assert.equal(p.no, i + 1);
    assert.ok(existsSync("public/hyaku/" + p.no + ".jpg") && p.kami && p.simo);
  }
  const mix = pack("mix"),
    icons = new Set(mix.flatMap((x) => x.split("_")));
  assert.equal(icons.size, 20);
  for (const a of icons)
    for (const b of icons) {
      const file = mix.find((v) => v === a + "_" + b || v === b + "_" + a);
      assert.ok(existsSync("public/mix/" + file + ".png"));
    }
});
test("two pools, starter and recurring five star, minimum four star", () => {
  assert.equal(pool.length, 173);
  assert.equal(pool.filter((x) => x.role).length, 48);
  for (let i = 0; i < 100; i++) {
    const r = ten(i, false);
    assert.equal(r.length, 10);
    assert.ok(r.every((x) => x.name && x.path));
    if (i % 9 === 0) assert.ok(r.some((x) => x.stars === 5));
    assert.ok(r.some((x) => x.stars === 4) || r.every((x) => x.stars === 5));
    assert.ok(ten(i, true).every((x) => x.stars === 5));
  }
});
test("legacy bag migration, gear swapping, repairing and enchanting", (t) => {
  const s = restore({
    bag: { 木竿: 1, 铁竿: 1, 诱钓: 3 },
    life: 4,
    luck: 1,
    total: 74,
  });
  assert.equal(s.spares.length, 2);
  assert.ok(repair(s, s.spares[0]));
  assert.equal(s.life, 28);
  assert.ok(equip(s, s.spares[0]));
  assert.equal(s.rod, "铁竿");
  assert.equal(s.spares[0].life, 28);
  assert.equal(s.spares[0].repairs, 1);
  assert.ok(equip(s, s.spares[0]));
  assert.equal(s.luck, 1);
  t.mock.method(Math, "random", () => 0);
  enchant(s, "诱钓");
  assert.equal(s.lure, 1);
  Math.random.mock.mockImplementation(() => 0.999);
  enchant(s, "诱钓");
  assert.equal(s.lure, 1);
  assert.equal(s.bag.诱钓, 1);
  cast(s, 1);
  assert.equal(s.bag.净化书, 1);
  const r = restore({ life: 0, coins: 0 });
  assert.ok(rescue(r));
  assert.equal(r.life, 30);
});
test("quantity, discounts, limits, coupons, daily reset, curse and recycling", () => {
  const s = restore({
    coins: 200000,
    purchases: 19,
    curseProgress: 9,
    bag: { 海草: 3, 唱片: 2, 鲑鱼: 8, 净化书: 1 },
  });
  s.rates.木竿 = 100;
  s.rates.鲑鱼 = 100;
  s.stock.鲑鱼 = 50;
  assert.match(trade(s, "木竿", 1, true), /购入/);
  assert.equal(s.coins, 199900);
  assert.equal(s.bag.宝藏诅咒, 1);
  assert.equal(s.coupons, 3);
  assert.ok(cleanse(s, 1));
  assert.equal(quote(s, "鲑鱼", 5, true), 175);
  trade(s, "鲑鱼", 5, true);
  assert.equal(s.coupons, 0);
  assert.equal(s.bought, 5);
  assert.equal(s.stock.鲑鱼, 45);
  assert.equal(limit(s, "鲑鱼", true), 25);
  const old = JSON.stringify(s);
  for (const n of [-1, 0, 26, NaN, Infinity, 1.1]) trade(s, "鲑鱼", n, true);
  assert.equal(JSON.stringify(s), old);
  const start = s.coins;
  trade(s, "鲑鱼", 5, false, undefined, true);
  assert.equal(s.bag.唱片, 1);
  assert.equal(s.coins, start + 400);
  const n = recycle(s);
  assert.ok(n > 0);
  assert.equal(recycle(s, true), n);
  assert.equal(recycle(s), 0);
  s.rodDeals = 10;
  assert.equal(limit(s, "木竿", true), 0);
  s.date = "2000-1-1";
  s.market = s.date;
  s.used = 50;
  resetDay(s);
  assert.deepEqual([s.used, s.bought, s.rodDeals], [0, 0, 0]);
  assert.equal(s.stock.木竿, 5);
});
test("forge consumes exact pieces and odds add to 100 with bonuses", (t) => {
  const s = restore({ bag: { 木竿: 6, 鳕鱼: 101, 海豚: 1 }, luck: 3 });
  assert.deepEqual(odds(s), {
    treasure: 5,
    pole: 11,
    fish: 38,
    waste: 46,
    air: 0,
  });
  assert.equal(craft(s, Array(3).fill(s.spares[0])), -1);
  t.mock.method(Math, "random", () => 0.99);
  assert.equal(craft(s, s.spares.slice(0, 3)), 0);
  Math.random.mock.mockImplementation(() => 0.1);
  s.spares.forEach((x) => (x.lure = 2));
  assert.equal(craft(s, s.spares.slice()), 1);
  assert.deepEqual(s.spares, [{ ...gear("铁竿"), lure: 2 }]);
  assert.equal(s.bag.木竿, 0);
});
