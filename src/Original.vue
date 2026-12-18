<script setup lang="ts">
import { watch, ref } from "vue";
import { library, readImage, online, offlineImages } from "./material";
const props = defineProps<{ path: string; alt: string; variation?: number }>();
const url = ref(""),
  error = ref(false);
watch(
  [library, () => props.path, online, () => props.variation],
  async ([map, path], _, cleanup) => {
    let active = true;
    url.value = "";
    error.value = false;
    let resource = "";
    cleanup(() => {
      active = false;
      if (resource) URL.revokeObjectURL(resource);
    });
    if (offlineImages[path] && !map.has(path.split("#")[0])) {
      url.value = offlineImages[path];
      return;
    }
    if (!path || (!map.size && !online.value)) return;
    try {
      const blob = await readImage(path, map, props.variation);
      if (active) url.value = resource = URL.createObjectURL(blob);
    } catch {
      if (active) error.value = true;
    }
  },
  { immediate: true },
);
</script>
<template>
  <img
    v-if="url && !error"
    class="original"
    :alt="alt"
    :src="url"
    @error="error = true"
  /><span v-else-if="error">原图不可用</span><slot v-else />
</template>
<style scoped>
.original {
  max-width: 100%;
  max-height: 48vh;
  object-fit: contain;
  border-radius: 12px;
  display: block;
  margin: 8px auto;
}
</style>
