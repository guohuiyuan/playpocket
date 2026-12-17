import { shallowRef } from "vue";
import { index, readFile } from "./material";
import { wives } from "./wives";
type Archive = Awaited<ReturnType<typeof index>>;
export const wifeFiles = shallowRef<Archive>();
export function useWifeArchive(files: Archive) {
  const entries: Archive = new Map();
  for (const [path, entry] of files) {
    const key = path.replace(/^[^/]+\/(?=wives\/)/, "");
    if (key.startsWith("wives/")) entries.set(key, entry);
  }
  if (!wives.every((r) => entries.has(r.path))) return false;
  wifeFiles.value = entries;
  return true;
}
export async function wifeURL(path: string) {
  if (wifeFiles.value)
    return URL.createObjectURL(await readFile(path, wifeFiles.value));
  return (
    "https://raw.githubusercontent.com/FloatTech/zbpwife/e1dba6b28d652ab6f23087a539abf3ab398bb5cb/wives/" +
    encodeURIComponent(path.slice(6))
  );
}
