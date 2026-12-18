<script setup lang="ts">
import { onUnmounted, ref, watch } from "vue";
import { library, online, readFile, readImage, web } from "../material";
import { drawFortune, type Fortune } from "../fortune";

const props = defineProps<{ card: Fortune; path: string; variation: number }>();
const url = ref("");
const failed = ref(false);
const fallback = '"Kaiti SC", KaiTi, STKaiti, serif';
let font: Promise<string> | undefined;
let registered: FontFace | undefined;
let disposed = false;
onUnmounted(() => {
  disposed = true;
  if (registered) document.fonts.delete(registered);
});
async function loadFont() {
  if (!library.value.has("Font/sakura.ttf") || !window.FontFace)
    return fallback;
  try {
    const bytes = await (await readFile("Font/sakura.ttf")).arrayBuffer();
    const face = await new FontFace("PocketSakura", bytes).load();
    if (disposed) return fallback;
    document.fonts.add(face);
    registered = face;
    return "PocketSakura, " + fallback;
  } catch {
    return fallback;
  }
}
function paper(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#fffaf1";
  ctx.fillRect(0, 0, 216, 428);
  ctx.strokeStyle = "#b42324";
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, 192, 404);
  ctx.strokeRect(22, 24, 172, 380);
  ctx.fillStyle = "#bd2826";
  ctx.fillRect(22, 24, 172, 60);
  ctx.fillStyle = "#30201b";
  ctx.font = "21px serif";
  ctx.textAlign = "center";
  ctx.fillText("運　勢", 108, 112);
}
watch(
  [() => props.card, () => props.path, () => props.variation, library, online],
  async ([card, path, variation, entries], _, cleanup) => {
    let active = true;
    cleanup(() => {
      active = false;
    });
    url.value = "";
    failed.value = false;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    let image: ImageBitmap | undefined;
    if (path) {
      try {
        image = await createImageBitmap(
          await readImage(path, entries, variation),
        );
      } catch {
        if (active) failed.value = true;
      }
    }
    if (image) {
      canvas.width = canvas.height = 480;
      ctx.drawImage(image, 0, 0, 480, 480);
      image.close();
    } else {
      canvas.width = 216;
      canvas.height = 428;
      paper(ctx);
    }
    if (!active) return;
    const family = entries.has("Font/sakura.ttf")
      ? await (font ??= loadFont())
      : fallback;
    if (!active) return;
    drawFortune(ctx, card, image ? 0 : -32, image ? 0 : -44, 480, family);
    url.value = canvas.toDataURL("image/png");
  },
  { immediate: true },
);
function download() {
  const a = document.createElement("a");
  a.href = url.value;
  a.download = "每日一签-" + props.card.title + ".png";
  a.click();
}
</script>
<template>
  <div v-if="url">
    <img class="original" :alt="card.title + ' · ' + card.content" :src="url" />
    <small v-if="failed">主题图未能加载，已生成素色签笺</small>
    <button v-if="web" @click="download">保存签图</button>
  </div>
  <p v-else>正在绘制签图…</p>
</template>
<style scoped>
.original {
  display: block;
  max-width: 100%;
  max-height: min(55dvh, 480px);
  margin: 10px auto;
  border-radius: 12px;
}
small {
  display: block;
}
</style>
