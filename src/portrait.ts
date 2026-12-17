// Manual hints and misses share a ceiling. Only misses spend an attempt.
export const sizes = [8, 12, 16, 24] as const;
export function portraitLevel(hints: number, misses: number) {
  return Math.min(sizes.length - 1, hints + misses);
}
