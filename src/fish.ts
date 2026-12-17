import data from "./packs/fish.json";
import { dateKey } from "./core";
export const items = data.物品,
  rods = items.filter((x) => x.类型 === "pole");
export const find = (name: string) => items.find((x) => x.名称 === name)!;
export function fresh() {
  return {
    date: dateKey(),
    used: 0,
    total: 0,
    bag: {} as Record<string, number>,
    rod: "木竿",
    life: 30,
    coins: 100,
    lure: 0,
    luck: 0,
    pet: false,
    seen: [] as string[],
  };
}
export type State = ReturnType<typeof fresh>;
export const count = (s: State, name: string) => s.bag[name] || 0;
export const food = (s: State) =>
  items.reduce((n, x) => n + (x.类型 === "fish" ? count(s, x.名称) : 0), 0);
export function drop(
  s: State,
  roll = Math.random() * 100,
  sub = Math.random() * 100,
) {
  let category = "";
  for (const c of data.分类) {
    let chance = c["概率[0-100)"];
    if (c.类型 === "treasure") chance += s.luck;
    if (c.类型 === "fish" && (s.pet || food(s) > 100)) chance += 30;
    if ((roll -= chance) < 0) {
      category = c.类型;
      break;
    }
  }
  if (!category && count(s, "海豚")) category = "waste";
  for (const x of items)
    if (x.类型 === category && (sub -= x["概率[0-100)"] || 0) < 0)
      return x.名称;
  return "赛博空气";
}
export function cast(s: State, n: number) {
  if (s.date !== dateKey()) {
    s.date = dateKey();
    s.used = 0;
  }
  const times = Math.min(
    50 - s.used,
    s.pet ? Math.floor(food(s) / 3) : s.life,
    n,
  );
  const result: Record<string, number> = {};
  for (let i = 0; i < times; i++) {
    if (s.pet) {
      for (let j = 0; j < 3; j++) {
        const fish = items.find(
          (x) => x.类型 === "fish" && count(s, x.名称) > 0,
        )!;
        s.bag[fish.名称]--;
      }
    } else s.life--;
    s.used++;
    s.total++;
    if (s.total % 75 === 0) s.bag["净化书"] = count(s, "净化书") + 1;
    for (let j = 0; j < (!s.pet && s.rod === "三叉戟" ? 3 : 1); j++) {
      const name = drop(s);
      const qty =
        s.pet &&
        name !== "美西螈" &&
        name !== "赛博空气" &&
        find(name).类型 !== "pole"
          ? 5
          : 1;
      result[name] = (result[name] || 0) + qty;
      if (name === "赛博空气") continue;
      s.bag[name] = count(s, name) + qty;
      if (!s.seen.includes(name)) s.seen.push(name);
    }
  }
  return result;
}
export const imageFor = (name: string) =>
  "McFish/" +
  (["净化书", "宝藏诅咒", "海之眷顾", "诱钓"].includes(name) ? "book" : name) +
  ".png";
