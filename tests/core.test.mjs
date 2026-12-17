import test from "node:test";
import assert from "node:assert/strict";
import {
  catalog,
  grade,
  resolveItems,
  shuffle,
  frequency,
} from "../src/core.ts";
import { encode, decode } from "../src/codec.ts";
test("registry, overrides and malformed configs", () => {
  assert.equal(new Set(catalog.map((x) => x.id)).size, 53);
  assert.deepEqual(
    resolveItems({ enabled: ["story", "cpstory"] }).map((x) => x.id),
    ["cpstory"],
  );
  assert.deepEqual(
    resolveItems(
      { enabled: ["word", "dish", "dish", "x", "pitch"], disabled: ["pitch"] },
      ["word"],
    ).map((x) => x.id),
    ["dish"],
  );
  assert.equal(resolveItems({ enabled: [] }).length, 0);
  assert.throws(() => resolveItems({ enabled: "x" }));
});
test("count repeated letters once, exact hits first", () =>
  assert.deepEqual(grade("apple", "puppy"), [
    "near",
    "miss",
    "hit",
    "miss",
    "miss",
  ]));
test("shuffle does not lose elements", () =>
  assert.deepEqual(shuffle([1, 2, 3]).sort(), [1, 2, 3]));
test("frequency", () => assert.equal(frequency("hello Hello world")[0][1], 2));
test("custom byte mappings round trip", () => {
  for (const s of ["", "😇", "苹果 🍎", "a", "ab", "abc", "a🌏\nZ", "\uFEFF"])
    for (const [start, bits] of [
      [0x4dc0, 6],
      [0x4e00, 8],
    ])
      assert.equal(decode(encode(s, start, bits), start, bits), s);
  assert.throws(() => decode("invalid", 0x4dc0, 6));
});
import {
  catchTier,
  reelPosition,
  memoryStars,
  puzzleIndex,
} from "../src/play.ts";
test("timing window and catch bonuses", () => {
  assert.deepEqual(
    [0, 500, 1000, 1500, 2000].map(reelPosition),
    [0, 50, 100, 50, 0],
  );
  assert.equal(catchTier(0.7, 1, false, 0), 0);
  assert.equal(catchTier(0.7, 1, true, 0), 1);
  assert.equal(catchTier(0.95, 1, false, 4), 2);
  assert.equal(catchTier(0.76, 2, false, 0), 1);
});
test("daily rotation crosses month boundaries", () => {
  const a = puzzleIndex("2026-12-31", 24);
  assert.equal(puzzleIndex("2027-1-1", 24), (a + 1) % 24);
  assert.equal(puzzleIndex("2026-12-31", 24), a);
  assert.throws(() => resolveItems({ picks: 123 }));
});
test("memory star ratings scale by board size", () => {
  for (const n of [4, 8, 12])
    assert.deepEqual(
      [n, n * 2, n * 3].map((m) => memoryStars(m, n)),
      [3, 2, 1],
    );
});
