import cards from "./packs/wish.json";
import { pick } from "./core";
export const pool = cards.map((path) => {
  const [, type, file] = path.split("/");
  const [kind, ...name] = file.slice(0, -4).split("_");
  return {
    path,
    type,
    kind,
    name: name.join("_"),
    stars: type.startsWith("five") ? 5 : type.startsWith("four") ? 4 : 3,
    role: type === "four" || type === "five",
  };
});
export const picture = (path: string) => "Genshin/Genshin.zip#" + path;
export function ten(round: number, gold: boolean) {
  const five = () => (Math.random() < 0.5 ? "five" : "five2");
  const four = () => (Math.random() < 0.5 ? "four" : "four2");
  const types: string[] = [];
  if (round % 9 === 0) types.push(five());
  while (types.length < 10) {
    const r = Math.floor(Math.random() * 1000);
    types.push(
      gold
        ? five()
        : r <= 800
          ? "Three"
          : r <= 885
            ? "four"
            : r <= 970
              ? "four2"
              : r <= 985
                ? "five"
                : "five2",
    );
  }
  if (
    !gold &&
    !types.some((t) => t.startsWith("four")) &&
    types.includes("Three")
  )
    types[types.lastIndexOf("Three")] = four();
  return types
    .map((t) => pick(pool.filter((c) => c.type === t)))
    .sort((a, b) => b.stars - a.stars);
}
