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
  assert.equal(new Set(catalog.map((x) => x.id)).size, 24);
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
