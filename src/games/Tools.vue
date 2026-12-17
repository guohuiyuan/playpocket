<script setup lang="ts">
import { computed, ref, watch, onMounted, shallowRef, onUnmounted } from "vue";
import { frequency } from "../core";
import { encode, decode } from "../codec";
const { id } = defineProps<{ id: string }>();
const text = ref(
  id === "poster"
    ? "今天也要\n好好生活"
    : id === "words"
      ? "晴天 阳光 海边 晴天 夏天 晴天 微风 阳光 夏天 晴天"
      : "Hello PlayPocket",
);
const mode = ref("翻转"),
  output = ref(""),
  theme = ref("#bdeee0"),
  canvas = ref<HTMLCanvasElement>(),
  rotation = ref(0),
  mirror = ref(false),
  filter = ref("原图"),
  photo = shallowRef<ImageBitmap>(),
  err = ref("");
function convert(reverse = false) {
  const start = mode.value === "卦象" ? 0x4dc0 : 0x4e00,
    bits = mode.value === "卦象" ? 6 : 8;
  try {
    output.value =
      mode.value === "翻转"
        ? [...text.value.toLowerCase()]
            .reverse()
            .map(
              (c) =>
                "ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz"[
                  "abcdefghijklmnopqrstuvwxyz".indexOf(c)
                ] ?? c,
            )
            .join("")
        : (reverse ? decode : encode)(text.value, start, bits);
  } catch {
    output.value = "格式不匹配，请确认转换类型和末尾数字。";
  }
}
const counts = computed(() => frequency(text.value));
async function upload(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (!f) return;
  err.value = "";
  try {
    if (f.size > 12 * 1024 * 1024) throw Error();
    const img = await createImageBitmap(f);
    if (!canvas.value) {
      img.close();
      return;
    }
    photo.value?.close();
    photo.value = img;
    rotation.value = 0;
    mirror.value = false;
    filter.value = "原图";
  } catch {
    err.value = "请选择 12 MB 以内的有效图片";
  }
}
function draw() {
  const c = canvas.value;
  if (!c) return;
  const ctx = c.getContext("2d")!;
  if (id === "poster") {
    c.width = 720;
    c.height = 960;
    ctx.fillStyle = theme.value;
    ctx.fillRect(0, 0, 720, 960);
    ctx.fillStyle = "#203236";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("PLAYPOCKET    ✦", 55, 84);
    ctx.font = "bold 64px sans-serif";
    const lines = text.value
      .split("\n")
      .flatMap((x) => x.match(/.{1,9}/gu) || [""])
      .slice(0, 8);
    lines.forEach((s, i) =>
      ctx.fillText(s, 55, 495 + (i - (lines.length - 1) / 2) * 86, 610),
    );
    ctx.fillRect(55, 868, 610, 4);
    ctx.font = "24px sans-serif";
    ctx.fillText(new Date().toLocaleDateString(), 55, 912);
    return;
  }
  const img = photo.value;
  if (!img) return;
  const scale = Math.min(1, 1800 / Math.max(img.width, img.height)),
    w = Math.max(1, Math.round(img.width * scale)),
    h = Math.max(1, Math.round(img.height * scale));
  c.width = rotation.value % 180 ? h : w;
  c.height = rotation.value % 180 ? w : h;
  ctx.translate(c.width / 2, c.height / 2);
  ctx.scale(mirror.value ? -1 : 1, 1);
  ctx.rotate((rotation.value * Math.PI) / 180);
  if (filter.value === "马赛克") {
    const tmp = document.createElement("canvas");
    tmp.width = Math.ceil(w / 18);
    tmp.height = Math.ceil(h / 18);
    tmp.getContext("2d")!.drawImage(img, 0, 0, tmp.width, tmp.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, -w / 2, -h / 2, w, h);
  } else {
    ctx.filter =
      filter.value === "黑白"
        ? "grayscale(1)"
        : filter.value === "反色"
          ? "invert(1)"
          : "none";
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
  }
}
function download() {
  const a = document.createElement("a");
  a.download = "playpocket.png";
  a.href = canvas.value!.toDataURL();
  a.click();
}
watch([text, theme, rotation, mirror, filter, photo], draw);
onMounted(draw);
onUnmounted(() => photo.value?.close());
</script>
<template>
  <textarea
    v-if="id !== 'photo'"
    v-model="text"
    :maxlength="id === 'poster' ? 72 : 10000"
    aria-label="输入文字"
  ></textarea>
  <template v-if="id === 'text'"
    ><div class="row">
      <button
        v-for="m of ['翻转', '卦象', '汉字']"
        :class="{ on: m === mode }"
        @click="
          mode = m;
          output = '';
        "
      >
        {{ m }}
      </button>
    </div>
    <p class="hint">自定义趣味编码，仅限本工具互转，不用于保密。</p>
    <div class="row">
      <button class="btn" @click="convert()">转换</button
      ><button v-if="mode !== '翻转'" @click="convert(true)">还原</button
      ><button
        :disabled="!output"
        @click="
          text = output;
          output = '';
        "
      >
        结果移到输入框
      </button>
    </div>
    <div class="panel" v-if="output">{{ output }}</div></template
  >
  <template v-else-if="id === 'words'"
    ><p>仅在本机分词，显示前 30 个高频词</p>
    <div class="panel">
      <span
        v-for="([w, n], i) of counts"
        :style="{
          fontSize: 15 + (n / counts[0][1]) * 30 + 'px',
          color: ['#177568', '#b44835', '#555899'][i % 3],
        }"
        >{{ w }}<sup>{{ n }}</sup>
      </span>
    </div></template
  >
  <template v-else>
    <template v-if="id === 'photo'"
      ><input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        @change="upload"
      />
      <p>{{ err || "本机处理图片，导出最长边为 1800 像素。" }}</p>
      <div class="row" v-if="photo">
        <button @click="rotation = (rotation + 90) % 360">旋转</button
        ><button @click="mirror = !mirror">镜像</button
        ><select v-model="filter" aria-label="滤镜">
          <option v-for="f in ['原图', '黑白', '反色', '马赛克']">
            {{ f }}
          </option>
        </select>
      </div></template
    >
    <div v-else class="row">
      背景
      <input
        type="color"
        aria-label="海报背景"
        v-model="theme"
        style="padding: 0; width: 60px; height: 36px"
      />
      最多显示 8 行
    </div>
    <canvas
      ref="canvas"
      v-show="id === 'poster' || photo"
      style="max-height: 380px"
    ></canvas>
    <div class="row">
      <button class="btn" v-if="id === 'poster' || photo" @click="download">
        下载 PNG
      </button>
    </div>
  </template>
</template>
