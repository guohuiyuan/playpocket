<script setup lang="ts">
import { ref, watch } from "vue";
import { library, online, offlineImages, readImage } from "../material";
import {
  paintWish,
  picture,
  wishLayers,
  wishWidth,
  wishHeight,
  stripStart,
  stripWidth,
  type WishCard,
} from "../wish";

const props = defineProps<{
  cards: WishCard[];
  owned: Record<string, number>;
  preview: boolean;
}>();
const selected = ref(-1),
  loading = ref(true),
  failed = ref(false),
  retry = ref(0);
const canvas = ref<HTMLCanvasElement>();
watch(
  [() => props.cards, library, online, retry],
  async ([cards, entries], _, cleanup) => {
    let active = true;
    cleanup(() => {
      active = false;
    });
    selected.value = -1;
    loading.value = true;
    failed.value = false;
    const images = new Map<string, ImageBitmap>();
    const paths = new Set(wishLayers(cards).map((layer) => layer.path));
    const results = await Promise.allSettled(
      [...paths].map(async (path) => {
        const key = picture(path);
        let blob: Blob;
        if (offlineImages[key] && !entries.has("Genshin/Genshin.zip")) {
          const response = await fetch(offlineImages[key]);
          if (!response.ok) throw Error("Missing local layer");
          blob = await response.blob();
        } else blob = await readImage(key, entries);
        if (!active) return;
        const img = await createImageBitmap(blob);
        images.set(path, img);
      }),
    );
    try {
      if (!active) return;
      const ctx = canvas.value?.getContext("2d");
      failed.value =
        !ctx ||
        results.some((r) => r.status === "rejected") ||
        !paintWish(ctx, cards, (path) => images.get(path));
    } finally {
      for (const img of images.values()) img.close();
      if (active) loading.value = false;
    }
  },
  { immediate: true },
);
function download() {
  if (!canvas.value || loading.value || failed.value) return;
  const link = document.createElement("a");
  link.href = canvas.value.toDataURL("image/png");
  link.download = "原神十连.png";
  link.click();
}
</script>

<template>
  <div class="result">
    <div class="picture" v-show="!failed" :aria-busy="loading">
      <canvas
        ref="canvas"
        :width="wishWidth"
        :height="wishHeight"
        :style="{ visibility: loading ? 'hidden' : 'visible' }"
        role="img"
        :aria-label="'十连结果，' + cards.map((c) => c.name).join('、')"
      ></canvas>
      <span v-if="loading" class="wait">正在合成十连图…</span>
      <button
        v-for="(card, i) of cards"
        :key="i"
        class="tile"
        :class="'star' + card.stars"
        :style="{
          left: ((stripStart + i * stripWidth) / wishWidth) * 100 + '%',
          width: (stripWidth / wishWidth) * 100 + '%',
        }"
        :aria-label="'第' + (i + 1) + '张 ' + card.name"
        :aria-pressed="selected === i"
        @click="selected = i"
        :disabled="loading"
      />
    </div>
    <div v-if="failed" class="hint">
      原图未能加载，抽卡结果已保留。<button @click="retry++">
        重新加载原图
      </button>
      <p>{{ cards.map((c) => c.name).join(" · ") }}</p>
    </div>
    <div v-else-if="!loading" class="tools">
      <span aria-live="polite"
        >{{ preview ? "卡池预览 · " : ""
        }}{{
          selected < 0
            ? "点选卡片查看名称和持有数量"
            : cards[selected].name +
              " · " +
              cards[selected].stars +
              " 星 · 已有 " +
              (owned[cards[selected].path] || 0) +
              " 张"
        }}</span
      >
      <button v-if="!preview" @click="download">保存十连图</button>
    </div>
  </div>
</template>
<style scoped>
.result {
  margin: 12px auto;
}
.picture {
  position: relative;
  background: #292634;
  border-radius: 11px;
  overflow: hidden;
}
canvas {
  width: 100%;
  height: auto;
  display: block;
}
.wait {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: white;
}
.picture .tile {
  position: absolute;
  top: 0;
  height: 100%;
  border: 0;
  background: transparent;
  padding: 0;
  min-width: 0;
  outline-offset: -3px;
}
.tile:hover,
.tile:focus-visible,
.tile[aria-pressed="true"] {
  box-shadow: inset 0 0 0 2px #ffeeb8;
  background: #ffebae17;
}
.tools {
  margin-top: 10px;
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  color: var(--muted);
  font-size: 13px;
  text-align: left;
}
.tools button {
  font-size: 13px;
  flex-shrink: 0;
}
</style>
