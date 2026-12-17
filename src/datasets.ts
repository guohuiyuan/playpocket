import { shallowRef, ref } from "vue";
import { gunzipSync, strFromU8 } from "fflate";
export function dataset<T>(name: string, init?: (data: T) => void) {
  const data = shallowRef<T>(),
    failed = ref(false);
  async function load() {
    failed.value = false;
    try {
      const response = await fetch("./zbp/" + name + ".bin");
      if (!response.ok) throw Error();
      const value = JSON.parse(
        strFromU8(gunzipSync(new Uint8Array(await response.arrayBuffer()))),
      );
      init?.(value);
      data.value = value;
    } catch {
      failed.value = true;
    }
  }
  load();
  return { data, failed, retry: load };
}
