import { computed, ref, shallowRef } from "vue";
import type { FileEntry } from "@zip.js/zip.js";
type Entries = Map<string, FileEntry>;
export const library = shallowRef<Entries>(new Map());
export const online = ref(false);
export const connected = computed(() => online.value || library.value.size > 0);
// Offline artwork is injected only into the Bilibili mobile build.
export const offlineImages: Record<string, string> =
  (globalThis as typeof globalThis & { pocketImages?: Record<string, string> })
    .pocketImages ?? {};
const upstream =
  "https://raw.githubusercontent.com/FloatTech/zbpdata/4a77ed75d66709f9109005cd669dc328c5c044c7/";
export function disconnect() {
  activeTheme = undefined;
  library.value = new Map();
  online.value = false;
  status.value = "";
}
export function connect() {
  disconnect();
  online.value = true;
  status.value = "按需加载上游原图";
}
export const status = ref("");
export const loading = ref(false);
export const web =
  import.meta.env.MODE !== "bilibili" && import.meta.env.MODE !== "douyin";
export async function index(file?: Blob) {
  if (!web) throw Error();
  const { ZipReader, BlobReader, HttpRangeReader } =
    await import("@zip.js/zip.js");
  const reader = new ZipReader(
    file ? new BlobReader(file) : new HttpRangeReader("./original.zip"),
    { useWebWorkers: false },
  );
  const map: Entries = new Map();
  for (const entry of await reader.getEntries())
    if (!entry.directory)
      map.set(entry.filename.replace(/^zbpdata-[^/]+\//, ""), entry);
  return map;
}
export async function mount(file?: File) {
  if (loading.value || !web) return;
  loading.value = true;
  status.value = "正在读取素材目录…";
  try {
    const entries = await index(file);
    if (!entries.has("Pig/pig_data.json") || !entries.has("Tarot/tarots.json"))
      throw Error();
    online.value = false;
    activeTheme = undefined;
    library.value = entries;
    status.value = "原包已连接 · " + entries.size + " 个文件";
  } catch {
    status.value = "无法识别，请重新选择完整的 zbpdata-main.zip";
  } finally {
    loading.value = false;
  }
}
export async function readFile(
  path: string,
  entries = library.value,
): Promise<Blob> {
  if (!web) throw Error();
  if (online.value && entries === library.value) {
    if (!/^[A-Za-z]+\//.test(path) || path.includes("..")) throw Error();
    const request = await fetch(
      upstream + path.split("/").map(encodeURIComponent).join("/"),
      { credentials: "omit", referrerPolicy: "no-referrer" },
    );
    if (!request.ok) throw Error();
    return request.blob();
  }
  const item = entries.get(path);
  if (!item || item.uncompressedSize > 32 * 1024 * 1024) throw Error();
  const { BlobWriter } = await import("@zip.js/zip.js");
  return item.getData(new BlobWriter(), {
    useWebWorkers: false,
    checkSignature: true,
  });
}
// Hold only the active theme so changing signs does not download the same ZIP again.
let activeTheme:
  { entries: Entries; path: string; index: Promise<Entries> } | undefined;
export async function readImage(
  path: string,
  entries = library.value,
  variation = 0,
): Promise<Blob> {
  const [archive, entry] = path.split("#");
  if (archive.endsWith(".zip")) {
    path = archive;
    if (activeTheme?.entries !== entries || activeTheme.path !== path) {
      activeTheme = {
        entries,
        path,
        index: readFile(path, entries).then(index),
      };
    }
    const theme = activeTheme;
    const set = await theme.index.catch((e) => {
      if (activeTheme === theme) activeTheme = undefined;
      throw e;
    });
    if (entry) return readFile(entry, set);
    const names = [...set.keys()].filter(
      (x) => !x.includes("__MACOSX") && /\.(jpe?g|png|gif|webp)$/i.test(x),
    );
    if (!names.length) throw Error();
    const day = new Date();
    return readImage(
      names[
        (variation +
          Math.floor(
            Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) /
              86400000,
          )) %
          names.length
      ],
      set,
    );
  }
  return readFile(path, entries);
}
