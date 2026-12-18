import { entries } from "./catalog";
export const groups = [
  "全部",
  "小游戏",
  "涨知识",
  "趣味测试",
  "生活助手",
  "创作工具",
];
export const catalog = entries.map(
  ([id, name, desc, group, component, bg]) => ({
    id,
    name,
    desc,
    group,
    component,
    bg,
  }),
);
export type Item = (typeof catalog)[number];
export type Config = {
  enabled?: string[];
  disabled?: string[];
  featured?: string;
  picks?: string[];
};
export function resolveItems(config: Config, hidden: string[] = []) {
  const list = config.enabled ?? catalog.map((x) => x.id);
  if (
    (config.picks !== undefined &&
      (!Array.isArray(config.picks) ||
        !config.picks.every((x) => typeof x === "string"))) ||
    !Array.isArray(list) ||
    !list.every((x) => typeof x === "string") ||
    (config.disabled !== undefined &&
      (!Array.isArray(config.disabled) ||
        !config.disabled.every((x) => typeof x === "string")))
  )
    throw Error("配置格式错误");
  return [...new Set(list)]
    .map((id) => catalog.find((x) => x.id === id))
    .filter(
      (x): x is Item =>
        !!x && !config.disabled?.includes(x.id) && !hidden.includes(x.id),
    );
}
export function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export function grade(answer: string, guess: string) {
  const inventory = [...answer];
  const marks = [...guess].map((c, i) => {
    if (c === inventory[i]) {
      inventory[i] = "";
      return "hit";
    }
    return "miss";
  });
  return marks.map((m, i) => {
    if (m === "hit") return m;
    const index = inventory.indexOf(guess[i]);
    if (index < 0) return "miss";
    inventory[index] = "";
    return "near";
  });
}
export function load<T>(key: string, initial: T): T {
  try {
    const v = JSON.parse(localStorage.getItem("playpocket:" + key) ?? "null");
    return v ?? initial;
  } catch {
    return initial;
  }
}
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem("playpocket:" + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function dateKey(d = new Date()) {
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
}
export function frequency(text: string) {
  const map = new Map<string, number>();
  const words =
    typeof Intl.Segmenter === "function"
      ? [...new Intl.Segmenter("zh", { granularity: "word" }).segment(text)]
          .filter((x) => x.isWordLike)
          .map((x) => x.segment)
      : (text.match(/[a-z0-9]+|[\u4e00-\u9fff]{1,2}/gi) ?? []);
  for (const w of words) {
    const k = w.toLowerCase();
    if (!"的了在有和是我你它这就与".split("").includes(k))
      map.set(k, (map.get(k) ?? 0) + 1);
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30);
}
