import test from "node:test";
import assert from "node:assert/strict";
import {
  pool,
  ten,
  restoredHand,
  wishReply,
  paintWish,
  poolPreview,
  drawTen,
} from "../src/wish.ts";

test("ys.go thresholds, five-star response and grouping characters before equipment", () => {
  const queue = [0, 800, 801, 885, 886, 970, 971, 985, 986, 999].flatMap(
    (n) => [(n + 0.25) / 1000, 0],
  );
  const result = ten(1, false, () => queue.shift());
  assert.equal(queue.length, 0);
  assert.deepEqual(
    result.map((c) => c.type),
    [
      "five",
      "five",
      "four",
      "four",
      "five2",
      "five2",
      "four2",
      "four2",
      "Three",
      "Three",
    ],
  );
  assert.deepEqual(wishReply(result), [
    "恭喜你抽到了:",
    "★五星角色★",
    result[0].name + " * " + result[1].name,
    "★五星武器★",
    result[4].name + " * " + result[5].name,
  ]);
  assert.deepEqual(
    restoredHand(result.map((c) => c.path).reverse()).map((c) => c.type),
    result.map((c) => c.type),
  );
});
test("guarantee follows ys.go even when a five-star weapon follows the four-star character", () => {
  const hand = ten(
    9,
    false,
    (() => {
      let first = true;
      return () => (first ? ((first = false), 0.99) : 0);
    })(),
  );
  assert.deepEqual(
    hand.slice(0, 2).map((x) => x.type),
    ["four", "five2"],
  );
  assert.equal(hand.filter((x) => x.stars === 3).length, 8);
  const plain = ten(1, false, () => 0);
  assert.equal(plain[0].type, "four");
  assert.deepEqual(wishReply(plain), ["十连成功~"]);
  const state = { round: 9, gold: true, owned: {}, last: [] };
  drawTen(state);
  assert.equal(state.round, 9);
  assert.ok(restoredHand(state.last).every((c) => c.stars === 5));
  state.gold = false;
  drawTen(state);
  assert.equal(state.round, 10);
  assert.ok(restoredHand(state.last).some((c) => c.stars === 5));
  assert.equal(
    Object.values(state.owned).reduce((a, b) => a + b),
    20,
  );
});
test("1920x1080 ten-pull composes the original 42 layers in order without cropping", () => {
  const draws = [];
  const hand = poolPreview(false);
  const ctx = {
    drawImage(...args) {
      draws.push(args);
    },
  };
  assert.equal(
    paintWish(ctx, hand, (p) => (p === hand[1].path ? undefined : p)),
    false,
  );
  assert.equal(draws.length, 0);
  assert.equal(
    paintWish(ctx, hand, (p) => p),
    true,
  );
  assert.equal(draws.length, 42);
  assert.deepEqual(draws.shift(), ["Genshin/bg0.jpg", 0, 0, 1920, 1080]);
  for (const [i, c] of hand.entries()) {
    const type = ["Three", "Four", "Five"][c.stars - 3];
    for (const key of [
      "Genshin/" + type.toLowerCase() + "_bg.jpg",
      c.path,
      "Genshin/gacha/" + type + "Star.png",
      "Genshin/" + c.kind + ".png",
    ]) {
      assert.deepEqual(draws.shift(), [key, 230 + 146 * i, 0, 146, 1080]);
    }
  }
  assert.deepEqual(draws.shift(), ["Genshin/Reply.png", 1270, 945, 650, 135]);
  assert.ok(pool.every((c) => !!c.kind));
});
