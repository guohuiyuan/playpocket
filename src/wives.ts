import names from "./packs/wives.json";
export const wives = names.map((file) => {
  const [, work, name] = file.match(/^\[([^\]]+)\](.+)\.(?:png|jpeg)$/)!;
  return { name, work, path: "wives/" + file };
});
export function dailyIndex(seed: number, date: string) {
  let hash = seed | 0;
  for (const c of date) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
  return (hash >>> 0) % wives.length;
}
export function another(index: number) {
  return (
    (index + 1 + Math.floor(Math.random() * (wives.length - 1))) % wives.length
  );
}
