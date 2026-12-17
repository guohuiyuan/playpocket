<script setup lang="ts">
import {
  computed,
  ref,
  reactive,
  shallowRef,
  watch,
  onMounted,
  onUnmounted,
} from "vue";
import {
  RotateCw,
  FlipHorizontal2,
  FlipVertical2,
  Download,
  RotateCcw,
  Shuffle,
} from "lucide-vue-next";
import {
  drawPhoto,
  drawPoster,
  posterDefaults,
  photoDefaults,
  templates,
  fonts,
  filters,
  sizes,
} from "./studio";
import { pick } from "./core";
const { poster } = defineProps<{ poster: boolean }>();
const p = reactive(posterDefaults()),
  f = reactive(photoDefaults());
const text = ref("今天也要\n好好生活"),
  canvas = ref<HTMLCanvasElement>(),
  image = shallowRef<ImageBitmap>();
const error = ref(""),
  loading = ref(false);
const ranges = {
  light: "亮度",
  contrast: "对比度",
  saturation: "饱和度",
  vignette: "暗角",
};
function theme(name: keyof typeof templates) {
  p.template = name;
  [p.background, p.ink] = templates[name];
}
function randomize() {
  theme(
    pick(
      (Object.keys(templates) as (keyof typeof templates)[]).filter(
        (x) => x !== p.template,
      ),
    ),
  );
  p.effect = pick(["原色", "浮雕", "光晕", "描边"]);
  p.font = pick(["宋体", "黑体", "楷体"] as (keyof typeof fonts)[]);
}
function reset() {
  Object.assign(f, photoDefaults());
  Object.assign(p, posterDefaults());
}
const overflow = computed(() => text.value.split("\n").length > 10);
let request = 0,
  frame = 0;
async function upload(e: Event) {
  const input = e.target as HTMLInputElement,
    file = input.files?.[0];
  if (!file) return;
  input.value = "";
  const version = ++request;
  loading.value = true;
  error.value = "";
  try {
    if (file.size > 12 * 1024 * 1024) throw Error();
    const bitmap = await createImageBitmap(file);
    if (request !== version) {
      bitmap.close();
      return;
    }
    image.value?.close();
    image.value = bitmap;
    reset();
  } catch {
    if (version === request) error.value = "请选择 12 MB 以内的有效图片";
  } finally {
    if (version === request) loading.value = false;
  }
}
function draw() {
  cancelAnimationFrame(frame);
  frame = 0;
  const c = canvas.value;
  if (!c) return;
  if (poster) drawPoster(c, p, text.value);
  else if (image.value) drawPhoto(c, image.value, f);
}
watch([p, f, text, image], () => {
  if (!frame) frame = requestAnimationFrame(draw);
});
onMounted(draw);
onUnmounted(() => {
  request++;
  cancelAnimationFrame(frame);
  image.value?.close();
});
function download() {
  if (frame) draw();
  canvas.value?.toBlob((blob) => {
    if (!blob) {
      error.value = "导出失败，请重新尝试";
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "playpocket.png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  });
}
</script>
<template>
  <div v-if="!poster" class="upload">
    <input
      type="file"
      aria-label="选择图片"
      accept="image/png,image/jpeg,image/webp"
      @change="upload"
    />
    <p class="hint">
      {{
        loading
          ? "读取图片中…"
          : "仅在本机处理，上传不超过 12 MB，导出最长边 1800 像素。"
      }}
    </p>
    <p v-if="!image">选择图片后可叠加滤镜、调色和边框。</p>
  </div>
  <p v-if="error" role="alert">{{ error }}</p>
  <div v-show="poster || image" class="studio">
    <div class="preview">
      <div class="stage"><canvas ref="canvas" aria-label="效果预览" /></div>
      <div class="row">
        <button
          class="btn"
          :disabled="loading || (poster && (overflow || !text.trim()))"
          @click="download"
        >
          <Download :size="16" />下载 PNG</button
        ><button @click="reset"><RotateCcw :size="15" />重置</button>
      </div>
    </div>
    <div class="adjust" v-if="poster">
      <textarea v-model="text" aria-label="输入文字" maxlength="72" rows="2" />
      <p v-if="overflow" role="alert">请把文字合并到 10 行以内再导出。</p>
      <div class="head">
        <b>海报模板</b
        ><button class="tile mix" @click="randomize">
          <Shuffle :size="15" />随机搭配
        </button>
      </div>
      <div class="swatches">
        <button
          v-for="(colors, name) in templates"
          :aria-pressed="p.template === name"
          :class="{ on: p.template === name }"
          @click="theme(name)"
        >
          <i
            aria-hidden="true"
            :style="{
              background:
                'linear-gradient(120deg,' + colors[0] + ',' + colors[2] + ')',
              color: colors[1],
            }"
            >Aa</i
          >{{ name }}
        </button>
      </div>
      <div class="grid">
        <label
          >比例<select v-model="p.size" aria-label="画布比例">
            <option v-for="(_, name) in sizes">{{ name }}</option>
          </select></label
        >
        <label
          >字体<select v-model="p.font" aria-label="海报字体">
            <option v-for="(_, name) in fonts">{{ name }}</option>
          </select></label
        >
        <label
          >对齐<select v-model="p.align" aria-label="文字对齐">
            <option value="left">居左</option>
            <option value="center">居中</option>
            <option value="right">居右</option>
          </select></label
        >
        <label
          >效果<select v-model="p.effect" aria-label="文字效果">
            <option v-for="s in ['原色', '浮雕', '描边', '光晕', '空心']">
              {{ s }}
            </option>
          </select></label
        >
      </div>
      <label class="range"
        >字号<input
          type="range"
          aria-label="字号"
          min="55"
          max="155"
          step="5"
          v-model.number="p.scale"
        /><output>{{ p.scale }}%</output></label
      >
      <div class="head">
        <label
          >背景<input v-model="p.background" type="color" aria-label="海报背景"
        /></label>
        <label
          >文字<input v-model="p.ink" type="color" aria-label="文字颜色"
        /></label>
        <label><input type="checkbox" v-model="p.date" />日期</label>
      </div>
      <p class="hint">最多 72 字、10 行，长句自动缩小以适应画布。</p>
    </div>
    <div class="adjust" v-else>
      <div class="transforms">
        <button @click="f.rotation = (f.rotation + 90) % 360">
          <RotateCw :size="16" />旋转
        </button>
        <button :class="{ on: f.mirror }" @click="f.mirror = !f.mirror">
          <FlipHorizontal2 :size="16" />镜像
        </button>
        <button :class="{ on: f.flip }" @click="f.flip = !f.flip">
          <FlipVertical2 :size="16" />上下翻转
        </button>
      </div>
      <div class="grid">
        <label
          >滤镜<select v-model="f.filter" aria-label="滤镜">
            <option v-for="s in filters">{{ s }}</option>
          </select></label
        >
        <label
          >边框<select v-model="f.frame" aria-label="边框">
            <option v-for="s in ['无边框', '白边', '黑边', '拍立得']">
              {{ s }}
            </option>
          </select></label
        >
      </div>
      <label class="range" v-if="f.filter === '马赛克'"
        >像素<input
          type="range"
          aria-label="像素"
          v-model.number="f.pixel"
          min="3"
          max="64"
        /><output>{{ f.pixel }}</output></label
      >
      <label v-for="(label, key) in ranges" class="range"
        >{{ label
        }}<input
          type="range"
          :aria-label="label"
          v-model.number="f[key]"
          :min="key === 'light' ? 30 : 0"
          :max="key === 'vignette' ? 100 : 200"
          step="5"
        /><output>{{ f[key] }}%</output></label
      >
    </div>
  </div>
</template>
<style scoped>
.studio {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: 22px;
  align-items: start;
  margin-top: 18px;
}
.stage {
  display: grid;
  place-items: center;
  min-height: 220px;
  background: var(--wash);
  padding: 12px;
  border-radius: 18px;
}
canvas {
  display: block;
  max-width: 100%;
  max-height: 440px;
  box-shadow: 0 5px 16px #211d3824;
  border-radius: 4px;
}
.adjust {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
  font-size: 14px;
  text-align: left;
}
.adjust textarea {
  min-height: 64px;
  padding: 10px;
  line-height: 1.5;
}
.head,
.adjust label {
  display: flex;
  align-items: center;
  gap: 6px;
}
.head {
  justify-content: space-between;
  flex-wrap: wrap;
}
.mix {
  color: var(--accent);
  background: none;
  font-size: 13px;
  padding: 4px;
  cursor: pointer;
}
.grid,
.swatches,
.transforms {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.swatches,
.transforms {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
}
.studio .adjust button:not(.tile) {
  padding: 8px 3px;
  font-size: 13px;
  gap: 5px;
}
.swatches button {
  flex-direction: column;
}
.swatches i {
  width: 90%;
  border-radius: 7px;
  font:
    bold 18px/1.65 Georgia,
    serif;
}
.adjust label {
  white-space: nowrap;
}
.adjust select {
  width: 100%;
  min-width: 0;
  padding: 9px 3px;
  font-size: 13px;
}
.adjust .range {
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr) 42px;
}
.range output {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.adjust input {
  padding: 0;
  accent-color: var(--accent);
  cursor: pointer;
}
.adjust input[type="range"] {
  width: 100%;
  height: 25px;
}
.adjust input[type="color"] {
  width: 38px;
  height: 30px;
  border-radius: 6px;
}
.studio .hint {
  margin: 0;
}
.preview {
  position: sticky;
  top: 8px;
}
@media (max-width: 690px) {
  .studio {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .adjust,
  .preview {
    width: 100%;
  }
  .preview {
    position: static;
  }
  .stage {
    min-height: 0;
  }
  canvas {
    max-height: 33vh;
  }
  .adjust {
    gap: 11px;
  }
}
</style>
