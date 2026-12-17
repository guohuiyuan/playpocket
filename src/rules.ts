export const diceScore = (a: number, b: number) =>
  a === b
    ? 0
    : (a > b ? 1 : -1) * (Math.max(a, b) === 6 ? 20 : Math.max(a, b) * 2);
export const coinScore = (guess: number, heads: number) =>
  Math.abs(guess - heads) > 2 ? -10 : heads * (guess === heads ? 10 : 5);
export const rscScore = (player: number, bot: number) =>
  [0, 1, -1][(player - bot + 3) % 3];
export const voteChoices = (raw: string) =>
  [
    ...new Set(
      raw
        .split(/还是|[，,\n、]/)
        .map((x) => x.trim())
        .filter(Boolean),
    ),
  ].slice(0, 20);
export function weighted<T extends { weight: number }>(
  items: T[],
  random = Math.random(),
) {
  let roll = random * items.reduce((n, x) => n + x.weight, 0);
  for (const item of items) if ((roll -= item.weight) < 0) return item;
  return items[items.length - 1];
}
