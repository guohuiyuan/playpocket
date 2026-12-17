import { shuffle } from "./core";
export function normalizeStory([text, x, y]: string[]) {
  const names = new Map<string, string>();
  if (x && x !== "ALL") names.set(x, "<攻>");
  if (y && y !== "ALL") names.set(y, "<受>");
  if (!names.size) return text;
  const keys = [...names.keys()]
    .sort((a, b) => b.length - a.length)
    .map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return text.replace(
    new RegExp("<攻>|<受>|" + keys.join("|"), "g"),
    (key) => names.get(key) ?? key,
  );
}
export const castStory = (text: string, a: string, b: string) =>
  text.replace(/<攻>|<受>/g, (k) => (k === "<攻>" ? a : b));

export function storyDeck<T>(list: T[], previous?: T) {
  const pool = shuffle([...new Set(list)]);
  if (pool.length > 1 && pool[pool.length - 1] === previous)
    [pool[0], pool[pool.length - 1]] = [pool[pool.length - 1], pool[0]];
  return pool;
}
