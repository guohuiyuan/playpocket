// Deterministic local-day puzzles, independent of the order players open games.
export function puzzleIndex(day: string, size: number) {
  const [y, m, d] = day.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000) % size;
}
// Some entries use "-" for missing definitions. Use a masked example instead.
export function idiomHint([word, pinyin, definition, , example]: string[]) {
  const mask = (s: string) => s.replaceAll(word, "□□□□");
  const meaning = mask(definition);
  if (/[一-龥]{2}/.test(meaning)) return meaning;
  if (example.includes(word)) return mask(example);
  return "完整读音 · " + pinyin;
}
export function reelPosition(ms: number) {
  const t = (ms % 2000) / 1000;
  return Math.round((t <= 1 ? t : 2 - t) * 100);
}
export function catchTier(
  roll: number,
  level: number,
  perfect: boolean,
  streak: number,
) {
  const value =
    roll +
    (level - 1) * 0.035 +
    (perfect ? 0.14 : 0) +
    Math.min(streak, 5) * 0.012;
  return value > 0.98 ? 2 : value > 0.77 ? 1 : 0;
}
export function memoryStars(moves: number, pairs: number) {
  return moves <= pairs * 1.5 ? 3 : moves <= pairs * 2.25 ? 2 : 1;
}
