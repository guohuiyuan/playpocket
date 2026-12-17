import data from "./packs/fish.json";
import { dateKey, pick } from "./core";
export const items = data.物品,
  rods = items.filter((x) => x.类型 === "pole");
export const find = (name: string) => items.find((x) => x.名称 === name)!;
export const maxLife = (name: string) => find(name).耐久上限!;
const int = (n: number) => Math.floor(Math.random() * n);
export function gear(rod: string, random = false) {
  return {
    rod,
    life: random ? 1 + int(maxLife(rod)) : maxLife(rod),
    repairs: random ? int(10) : 0,
    lure: random ? int(3) : 0,
    luck: random ? int(2) : 0,
  };
}
export type Gear = ReturnType<typeof gear>;
type Prices = Record<string, number>;
export function fresh() {
  return {
    ...gear("木竿"),
    date: dateKey(),
    used: 0,
    total: 0,
    progress: 0,
    bag: {} as Prices,
    spares: [] as Gear[],
    coins: 100,
    pet: false,
    seen: [] as string[],
    market: "",
    rates: {} as Prices,
    stock: {} as Prices,
    rodDeals: 0,
    bought: 0,
    purchases: 0,
    coupons: 0,
    curseProgress: 0,
  };
}
export type State = ReturnType<typeof fresh>;
export const count = (s: State, name: string) => s.bag[name] || 0;
export const food = (s: State) =>
  items.reduce((n, x) => n + (x.类型 === "fish" ? count(s, x.名称) : 0), 0);
export function restore(old: Partial<State>) {
  const s = { ...fresh(), ...old };
  if (!old.spares)
    for (const x of rods)
      for (let i = 0; i < count(s, x.名称); i++) s.spares.push(gear(x.名称));
  if (old.progress === undefined) s.progress = s.total % 75;
  s.seen = [
    ...new Set([
      ...s.seen,
      s.rod,
      ...items.filter((x) => count(s, x.名称) > 0).map((x) => x.名称),
    ]),
  ];
  resetDay(s);
  return s;
}
export function resetDay(s: State) {
  const date = dateKey();
  if (s.date !== date) {
    s.date = date;
    s.used = 0;
    s.rodDeals = 0;
    s.bought = 0;
  }
  if (s.market === date) return;
  s.market = date;
  const fish = pick(items.filter((x) => x.类型 === "fish")).名称;
  for (const x of items) {
    const name = x.名称;
    s.rates[name] = (s.stock[name] || 0) > 150 ? 90 + int(20) : 50 + int(150);
    // Solo market replenishes stock without other players.
    s.stock[name] =
      x.类型 === "waste" || !x.价格
        ? 0
        : name === "木竿"
          ? 5
          : x.类型 === "pole"
            ? 1 + int(3)
            : name === fish
              ? Math.max(1, 100 - s.rates[name])
              : x.类型 === "fish"
                ? 10 + int(21)
                : 1 + int(5);
  }
}
export function odds(s: State) {
  const bonus = food(s) > 100 || s.pet,
    level = s.pet ? 0 : s.luck;
  const base = Object.fromEntries(
    data.分类.map((c) => [c.类型, c["概率[0-100)"]]),
  );
  const raw = bonus ? { treasure: 2, pole: 8, fish: 35, waste: 45 } : base;
  const air = count(s, "海豚") ? 0 : bonus ? 10 : 40;
  return {
    treasure: raw.treasure + level,
    pole: raw.pole + level,
    fish: raw.fish + level,
    waste: raw.waste - 3 * level + (count(s, "海豚") ? (bonus ? 10 : 40) : 0),
    air,
  };
}
export function drop(
  s: State,
  roll = Math.random() * 100,
  sub = Math.random() * 100,
  chances = odds(s),
) {
  for (const c of data.分类) {
    if ((roll -= chances[c.类型 as keyof typeof chances]) >= 0) continue;
    for (const x of items)
      if (x.类型 === c.类型 && (sub -= x["概率[0-100)"] || 0) < 0)
        return x.名称;
    break;
  }
  return "赛博空气";
}
function add(s: State, name: string, n = 1, pole?: Gear) {
  s.bag[name] = count(s, name) + n;
  if (!s.seen.includes(name)) s.seen.push(name);
  if (find(name).类型 === "pole")
    for (let i = 0; i < n; i++) s.spares.push(pole ?? gear(name));
}
function take(s: State, p: Gear) {
  const i = s.spares.indexOf(p);
  if (i < 0) return false;
  s.spares.splice(i, 1);
  s.bag[p.rod]--;
  return true;
}
export function cast(s: State, n: number) {
  resetDay(s);
  const result: Prices = {};
  if (!Number.isSafeInteger(n) || n < 1) return result;
  const times = Math.min(
    50 - s.used,
    s.pet ? Math.floor(food(s) / 3) : s.life,
    n,
  );
  if (times < 1) return result;
  if (s.pet) {
    let need = 3 * times;
    for (const x of items)
      if (x.类型 === "fish" && need > 0) {
        const k = Math.min(count(s, x.名称), need);
        if (k) {
          s.bag[x.名称] -= k;
          need -= k;
        }
      }
  } else s.life -= times;
  s.used += times;
  s.total += times;
  const rolls = times * (!s.pet && s.rod === "三叉戟" ? 3 : 1);
  const chances = odds(s);
  for (let j = 0; j < rolls; j++) {
    const name = drop(s, undefined, undefined, chances);
    const pole = name !== "赛博空气" && find(name).类型 === "pole";
    const qty =
      s.pet && !pole && name !== "美西螈" && name !== "赛博空气" ? 5 : 1;
    result[name] = (result[name] || 0) + qty;
    if (name !== "赛博空气")
      add(s, name, qty, pole ? gear(name, true) : undefined);
  }
  s.progress += rolls;
  while (s.progress >= 75) {
    s.progress -= 75;
    add(s, "净化书");
  }
  return result;
}
export function equip(s: State, p: Gear) {
  if (!take(s, p)) return false;
  const { rod, life, luck, lure, repairs } = s;
  if (life > 0) add(s, rod, 1, { rod, life, luck, lure, repairs });
  Object.assign(s, p);
  s.pet = false;
  return true;
}
export function rescue(s: State) {
  if (s.life > 0 || s.spares.length || s.pet) return false;
  if (s.coins >= 100) s.coins -= 100;
  Object.assign(s, gear("木竿"));
  return true;
}
export function repair(s: State, p: Gear) {
  if (
    s.pet ||
    s.repairs >= 10 ||
    p.rod !== s.rod ||
    s.life >= maxLife(s.rod) ||
    !take(s, p)
  )
    return false;
  const max = maxLife(s.rod);
  s.life =
    s.rod === "三叉戟"
      ? max
      : Math.min(
          max,
          s.life +
            Math.max(1, Math.floor(p.life * (s.spares.length > 10 ? 1 : 0.8))),
        );
  s.repairs++;
  for (const k of ["luck", "lure"] as const)
    if (p[k] && int(100) < 50) s[k] = Math.min(3, s[k] + p[k]);
  return true;
}
export function enchant(s: State, book: "诱钓" | "海之眷顾") {
  const k = book === "诱钓" ? "lure" : "luck";
  if (s.pet || !s.life || !count(s, book) || s[k] >= 3) return "当前不能附魔";
  s.bag[book]--;
  if (int(100) > 50) return "附魔失败，已消耗一本" + book;
  s[k]++;
  return book + "升至 " + s[k] + " 级";
}
export function craft(s: State, materials: Gear[]) {
  const first = materials[0];
  if (
    !first ||
    materials.length % 3 ||
    new Set(materials).size !== materials.length ||
    materials.some((p) => p.rod !== first.rod || !s.spares.includes(p))
  )
    return -1;
  const next = rods[rods.findIndex((x) => x.名称 === first.rod) + 1];
  if (!next) return -1;
  let made = 0;
  for (let i = 0; i < materials.length; i += 3) {
    const group = materials.slice(i, i + 3);
    for (const p of group) take(s, p);
    if (int(100) >= 90) continue;
    const p = gear(next.名称);
    for (const k of ["lure", "luck"] as const)
      p[k] = Math.floor(group.reduce((v, x) => v + x[k], 0) / 3);
    add(s, p.rod, 1, p);
    made++;
  }
  return made;
}
export function cleanse(s: State, n: number) {
  if (
    !Number.isSafeInteger(n) ||
    n <= 0 ||
    n > Math.min(count(s, "宝藏诅咒"), count(s, "净化书"))
  )
    return false;
  s.bag.宝藏诅咒 -= n;
  s.bag.净化书 -= n;
  return true;
}
export const rate = (s: State, name: string) => s.rates[name] ?? 100;
export function price(s: State, name: string, p?: Gear) {
  const value = find(name).价格 ?? 0;
  const extra = p
    ? p.life -
      maxLife(p.rod) -
      p.repairs * 2 +
      Math.floor(p.lure * 6 * rate(s, "诱钓")) +
      Math.floor(p.luck * 18 * rate(s, "海之眷顾"))
    : 0;
  return Math.max(0, Math.floor(((value + extra) * rate(s, name)) / 100));
}
export function limit(s: State, name: string, buy: boolean) {
  const x = find(name);
  if (!x.价格) return 0;
  let n = buy ? s.stock[name] || 0 : count(s, name);
  if (x.类型 === "pole")
    n = Math.min(n, 10 - s.rodDeals, buy ? 51 - s.spares.length : 1);
  else if (buy) n = Math.min(n, 30 - s.bought);
  if (buy && name === "净化书")
    n = Math.min(n, count(s, "宝藏诅咒") - count(s, name));
  if (!buy && s.pet && name === "美西螈") n--;
  return Math.max(0, n);
}
export function quote(
  s: State,
  name: string,
  n: number,
  buy: boolean,
  p?: Gear,
  disc = false,
) {
  const unit = price(s, name, p);
  const curse = count(s, "宝藏诅咒");
  if (!buy)
    return (
      Math.floor(
        ((unit * (disc ? 2 : 1) * Math.max(0, 100 - 10 * curse)) / 100) * 0.8,
      ) * n
    );
  const half = Math.min(s.coupons, n);
  return Math.floor(
    (((n - half) * unit + half * Math.floor(unit / 2)) * (100 + 10 * curse)) /
      100,
  );
}
export function trade(
  s: State,
  name: string,
  n: number,
  buy: boolean,
  p?: Gear,
  disc = false,
) {
  resetDay(s);
  const x = items.find((x) => x.名称 === name);
  if (!x || !Number.isSafeInteger(n) || n <= 0 || n > limit(s, name, buy))
    return "数量超出可交易范围";
  const pole = x.类型 === "pole";
  if (
    (p && (buy || !pole || p.rod !== name || !s.spares.includes(p))) ||
    (!buy && pole && !p)
  )
    return "请选择对应的鱼竿";
  if (disc && (buy || count(s, "唱片") < 1 + (name === "唱片" ? n : 0)))
    return "没有多余唱片";
  const coins = quote(s, name, n, buy, p, disc);
  if (buy) {
    if (s.coins < coins) return "金币不足";
    s.coins -= coins;
    s.stock[name] -= n;
    if (s.coupons) s.coupons -= Math.min(n, s.coupons);
    else if (++s.purchases >= 20) {
      s.purchases = 0;
      s.coupons = 3;
    }
    if (!pole) s.bought += n;
    add(s, name, n);
  } else {
    if (!coins) return "交易所得为零，请先消除诅咒";
    if (p) take(s, p);
    else s.bag[name] -= n;
    if (disc) s.bag.唱片--;
    if (x.类型 !== "waste" && !pole)
      s.stock[name] = Math.min(255, (s.stock[name] || 0) + n);
    s.coins += coins;
  }
  if (pole) {
    s.rodDeals += n;
    s.curseProgress += n;
    if (s.curseProgress >= 10) {
      s.curseProgress -= 10;
      add(s, "宝藏诅咒");
    }
  }
  return (
    (buy ? "购入" : "卖出") +
    name +
    " × " +
    n +
    "，金币 " +
    (buy ? "−" : "+") +
    coins
  );
}
export function recycle(s: State, sell = false) {
  const waste = items.filter((x) => x.类型 === "waste");
  const sum = waste.reduce(
    (n, x) => n + quote(s, x.名称, count(s, x.名称), false),
    0,
  );
  if (sell && sum > 0) {
    for (const x of waste) s.bag[x.名称] = 0;
    s.coins += sum;
  }
  return sum;
}
export const imageFor = (name: string) =>
  "McFish/" +
  (["净化书", "宝藏诅咒", "海之眷顾", "诱钓"].includes(name) ? "book" : name) +
  ".png";
