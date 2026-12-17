<script setup lang="ts">
import { portraitLevel, sizes } from "../portrait";
import { computed, ref, watch, onUnmounted, shallowRef } from "vue";
import { shuffle, load, save } from "../core";
import {
  connected,
  index,
  readFile,
  readImage,
  library,
  online,
  offlineImages,
} from "../material";
import { wives } from "../wives";
import { wifeURL, wifeFiles, useWifeArchive } from "../wife-source";
import poems from "../packs/poems.json";
import Pack from "../Pack.vue";
const props = defineProps<{ restricted: boolean }>();
const clickAnswers = import.meta.env.MODE === "douyin";
const bundled = wives.filter((r) => offlineImages[r.path]);
type Role = { name: string; work: string; path: string };
const poets = poems.map((p) => ({
  name: p.sakusya,
  work: p.kami,
  path: "./hyaku/" + p.no + ".jpg",
}));
const baked = Object.keys(offlineImages)
  .filter((k) => k.startsWith("Genshin/"))
  .map((path) => ({
    path,
    name: path.split("/").pop()!.slice(0, -4).split("_").slice(1).join("_"),
    work: "原包角色",
  }));
const game = shallowRef<Role[]>(baked),
  local = shallowRef<Role[]>([]);
let archive: Awaited<ReturnType<typeof index>> | undefined;
const mode = ref(
    bundled.length ||
      (!props.restricted &&
        (wifeFiles.value || location.hostname === "guohuiyuan.github.io"))
      ? "Wife 图库"
      : baked.length
        ? "原包角色"
        : "歌牌人物",
  ),
  error = ref(""),
  canvas = ref<HTMLCanvasElement>(),
  showChoices = ref(false),
  hints = ref(0),
  ready = ref(false);
const source = computed(() =>
  mode.value === "Wife 图库"
    ? bundled.length
      ? bundled
      : wives
    : mode.value === "歌牌人物"
      ? poets
      : mode.value === "原包角色"
        ? game.value
        : local.value,
);
const question = ref<Role>(),
  options = ref<Role[]>([]),
  wrong = ref<string[]>([]),
  out = ref(""),
  guess = ref("");
const streak = ref(0),
  best = ref(load("portrait-best", 0)),
  seconds = ref(120);
// The original is only shown once the round has ended.
const level = computed(() => portraitLevel(hints.value, wrong.value.length));
const atLimit = computed(() => level.value === sizes.length - 1);
let image: HTMLImageElement | undefined;
function draw() {
  const el = canvas.value;
  if (!el || !image) return;
  const w = image.naturalWidth,
    h = image.naturalHeight;
  // Focus on the illustration below the poem or the face in a tall wish strip.
  const side = Math.min(w, h);
  const focus =
    mode.value === "Wife 图库"
      ? 0
      : mode.value === "原包角色"
        ? 0.39
        : mode.value === "歌牌人物"
          ? 0.58
          : 0.5;
  const top = Math.max(0, Math.min(h - side, h * focus - side / 2));
  const pixels = Math.min(
    sizes[level.value],
    baked.length ? 24 : Math.max(1, Math.floor(side / 2)),
  );
  el.width = el.height = pixels;
  const ctx = el.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, (w - side) / 2, top, side, side, 0, 0, pixels, pixels);
}
watch(level, draw);
let limit = 0,
  token = 0,
  objectURL = "";
function clear() {
  token++;
  ready.value = false;
  image = undefined;
  if (objectURL) URL.revokeObjectURL(objectURL);
  objectURL = "";
}
const tick = setInterval(() => {
  if (!ready.value || out.value) return;
  seconds.value = Math.max(0, Math.ceil((limit - Date.now()) / 1000));
  if (!seconds.value) finish("时间到");
}, 500);
onUnmounted(() => {
  clearInterval(tick);
  clear();
});
async function next() {
  const last = question.value;
  clear();
  const id = token;
  wrong.value = [];
  guess.value = "";
  hints.value = 0;
  showChoices.value = false;
  out.value = "";
  error.value = "";
  seconds.value = 120;
  question.value = undefined;
  const q = shuffle(source.value.filter((v) => v !== last))[0];
  if (!q) return;
  question.value = q;
  options.value = shuffle([
    q,
    ...shuffle(
      Array.from(
        new Map(
          source.value.filter((x) => x.name !== q.name).map((x) => [x.name, x]),
        ).values(),
      ),
    ).slice(0, 3),
  ]);
  try {
    const img = new Image();
    if (offlineImages[q.path]) img.src = offlineImages[q.path];
    else if (!props.restricted && mode.value === "Wife 图库") {
      const url = await wifeURL(q.path);
      if (id !== token) {
        if (url.startsWith("blob:")) URL.revokeObjectURL(url);
        return;
      }
      if (url.startsWith("blob:")) objectURL = url;
      img.referrerPolicy = "no-referrer";
      img.src = url;
    } else if (mode.value === "歌牌人物") img.src = q.path;
    else {
      const blob =
        mode.value === "原包角色"
          ? await readImage(q.path)
          : await readFile(q.path, archive);
      if (id !== token) return;
      img.src = objectURL = URL.createObjectURL(blob);
    }
    await img.decode();
    if (id !== token) return;
    image = img;
    draw();
    limit = Date.now() + 120000;
    ready.value = true;
  } catch {
    if (id === token) error.value = "图片读取失败，请重试或切换图库。";
  }
}
watch([mode, source], next, { immediate: true });
if (import.meta.env.MODE !== "bilibili" && import.meta.env.MODE !== "douyin") {
  watch(
    [library, online],
    async (_, __, cleanup) => {
      let valid = true;
      cleanup(() => (valid = false));
      game.value = [];
      if (!connected.value) {
        if (mode.value === "原包角色") mode.value = "歌牌人物";
        return;
      }
      const { pool, picture } = await import("../wish");
      if (valid) {
        game.value = pool
          .filter((x) => x.role)
          .map((x) => ({
            name: x.name,
            work: x.kind + " · " + x.stars + " 星",
            path: picture(x.path),
          }));
        if (mode.value === "歌牌人物") mode.value = "原包角色";
      }
    },
    { immediate: true },
  );
}
async function upload(e: Event) {
  const input = e.target as HTMLInputElement,
    file = input.files?.[0];
  if (!file) return;
  input.value = "";
  try {
    const files = await index(file);
    if (useWifeArchive(files)) {
      if (mode.value === "Wife 图库") await next();
      else mode.value = "Wife 图库";
      return;
    }
    const roles: Role[] = [];
    for (const path of files.keys()) {
      const m = path.match(
        /(?:^|\/)\[([^\]]+)\]([^/]+)\.(?:png|jpe?g|webp|gif)$/i,
      );
      if (m) roles.push({ name: m[2], work: m[1], path });
    }
    const distinct = Array.from(
      new Map(roles.map((r) => [r.name, r])).values(),
    );
    if (distinct.length < 4) throw Error();
    archive = files;
    local.value = distinct;
    mode.value = "我的图库";
  } catch {
    error.value = "请用至少四个不同角色的 ZIP，文件名格式为 [作品]角色名.png。";
  }
}
function finish(s: string) {
  out.value = s;
  streak.value = s === "答对了" ? streak.value + 1 : 0;
  if (streak.value > best.value) {
    best.value = streak.value;
    save("portrait-best", best.value);
  }
}
const clean = (s: string) => s.normalize("NFKC").trim().toLowerCase();
function answer(s: string) {
  if (!ready.value || out.value || !s.trim() || wrong.value.includes(clean(s)))
    return;
  if (question.value && clean(s) === clean(question.value.name))
    finish("答对了");
  else {
    wrong.value.push(clean(s));
    guess.value = "";
    if (wrong.value.length === 3) finish("机会用完了");
  }
}
</script>
<template>
  <div v-if="!restricted || baked.length" class="row">
    <button
      v-for="s in restricted
        ? bundled.length
          ? ['Wife 图库', '原包角色']
          : ['原包角色', '歌牌人物']
        : ['Wife 图库', '歌牌人物', '原包角色', '我的图库']"
      :class="{ on: mode === s }"
      @click="mode = s"
    >
      {{ s }}
    </button>
  </div>
  <p class="source-note" v-if="mode === 'Wife 图库' && !bundled.length">
    Wife · 516 张 ·
    {{ wifeFiles ? "本地原图" : "在线原图，可在我的图库导入 ZIP" }}
  </p>
  <Pack v-if="mode === '原包角色' && !connected && !restricted" />
  <label v-if="mode === '我的图库' && !restricted"
    >导入 ZIP · 至少四张 [作品]角色名.png<input
      type="file"
      accept=".zip"
      @change="upload"
  /></label>
  <p v-if="error" role="alert">{{ error }}</p>
  <template v-if="question">
    <div class="portrait-board">
      <div class="clues">
        <p class="stats">
          <span>{{ seconds }} 秒 · 剩 {{ 3 - wrong.length }} 次</span>
          <span>连对 {{ streak }} · 最佳 {{ best }}</span>
        </p>
        <div class="crop" :class="{ revealed: out }">
          <img
            v-if="out && image"
            :src="image.src"
            :alt="question.name + ' · ' + question.work"
            referrerpolicy="no-referrer"
          />
          <canvas
            ref="canvas"
            v-show="ready && !out"
            role="img"
            :aria-label="'像素人物，清晰度第' + (level + 1) + '档，共四档'"
          ></canvas>
          <span v-if="!ready && !error">加载中…</span>
        </div>
        <p v-if="!out" class="hint" role="status">
          <strong
            >{{ wrong.length ? "猜错了 · " : "" }}清晰度 {{ level + 1 }} /
            {{ sizes.length }}</strong
          >
          <span>{{
            atLimit ? "已达到提示上限" : "可多次提示，答错也会更清晰"
          }}</span>
        </p>
      </div>
      <div class="answer-box">
        <template v-if="!out">
          <form
            v-if="!clickAnswers"
            @submit.prevent="answer(guess)"
            class="row guess-form"
          >
            <input
              type="text"
              aria-label="角色名"
              v-model="guess"
              placeholder="输入角色名"
              enterkeyhint="send"
              autocomplete="off"
              :spellcheck="false"
              @keydown.enter="
                ($event.isComposing || $event.keyCode === 229) &&
                $event.preventDefault()
              "
              maxlength="48"
            />
            <button
              type="submit"
              class="btn"
              :disabled="
                !ready || !guess.trim() || wrong.includes(clean(guess))
              "
            >
              提交
            </button>
          </form>
          <div class="row quiz-tools">
            <button :disabled="!ready || atLimit" @click="hints++">
              {{ atLimit ? "已达上限" : "提示" }}
            </button>
            <button
              class="btn"
              :disabled="!ready"
              :aria-expanded="showChoices"
              @click="showChoices = !showChoices"
            >
              {{ showChoices ? "收起候选" : "查看候选" }}
            </button>
            <button @click="next">跳过</button>
          </div>
          <template v-if="showChoices">
            <p v-if="!clickAnswers" class="ref-note">
              候选仅供参考，请手动输入角色名
            </p>
            <div class="choices" aria-label="候选角色">
              <template v-for="r of options" :key="r.name">
                <button
                  v-if="clickAnswers"
                  :disabled="wrong.includes(clean(r.name))"
                  @click="answer(r.name)"
                >
                  {{ r.name }}
                </button>
                <span v-else :class="{ miss: wrong.includes(clean(r.name)) }">{{
                  r.name
                }}</span>
              </template>
            </div>
          </template>
        </template>
        <template v-else>
          <h3 role="status">{{ out }} · {{ question.name }}</h3>
          <p>{{ question.work }}</p>
          <button class="btn" @click="next">下一题</button>
        </template>
      </div>
    </div>
  </template>
</template>
<style scoped>
.portrait-board {
  display: grid;
  align-items: center;
  gap: 12px;
  margin: 0 auto;
  max-width: 790px;
}
.answer-box,
.clues {
  min-width: 0;
}
.crop {
  width: min(100%, clamp(180px, 36dvh, 320px));
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 18px;
  margin: auto;
  background: var(--wash, #ffe4ee);
  display: grid;
  place-items: center;
}
.crop.revealed {
  width: min(100%, clamp(235px, 50dvh, 390px));
  background: white;
}
.crop img {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 0;
  object-fit: contain;
  max-height: 100%;
}
.crop.revealed {
  grid-template-rows: minmax(0, 1fr);
  grid-template-columns: minmax(0, 1fr);
}
@media (max-height: 580px) and (max-width: 679px) {
  .portrait-board:has(.revealed) .clues {
    display: flex;
    flex-direction: column;
  }
  .portrait-board:has(.revealed) {
    grid-template-columns: 1fr 1fr;
  }
  .portrait-board .crop.revealed {
    width: min(100%, 52dvh);
  }
}
.crop canvas {
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
}
.game .clues p {
  display: flex;
  gap: 2px 12px;
  justify-content: center;
  flex-wrap: wrap;
  margin: 8px auto;
}
.hint strong {
  color: var(--accent);
}
.game .guess-form,
.game .quiz-tools {
  margin: 8px auto;
  gap: 6px;
  flex-wrap: nowrap;
  max-width: 410px;
}
.game .guess-form input {
  font-size: 16px;
  min-width: 0;
  flex: 1;
}
.game .quiz-tools button {
  flex: 1;
  white-space: nowrap;
}
.game p.ref-note,
.game p.source-note {
  font-size: 13px;
  margin: 6px auto;
}
.choices {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  max-width: 410px;
  margin: 6px auto;
  overflow-wrap: anywhere;
}
.choices span {
  padding: 7px 3px;
  font-weight: 600;
  background: var(--wash, #fff0f4);
  border-radius: 10px;
  line-height: 1.3;
}
.miss {
  opacity: 0.55;
  text-decoration: line-through;
}
@media (min-width: 680px) {
  .portrait-board {
    grid-template-columns: 1fr 1.1fr;
    gap: 22px;
  }
  .crop {
    width: min(100%, clamp(130px, 45dvh, 330px));
  }
  .game .quiz-tools button:not(.tile) {
    padding-inline: 5px;
  }
}
@media (max-height: 580px) {
  .game .guess-form input,
  .game .guess-form button,
  .game .quiz-tools button:not(.tile) {
    padding: 5px;
    min-height: 34px;
  }
  .game .clues p,
  .game .guess-form,
  .game .quiz-tools {
    font-size: 13px;
    margin: 3px auto;
  }
  .portrait-board {
    gap: 2px;
  }
  .choices {
    gap: 4px;
    margin: 4px auto;
    font-size: 13px;
  }
  .choices span {
    padding: 3px;
  }
  .game p.ref-note,
  .game p.source-note {
    font-size: 12px;
    margin: 3px auto;
  }
  .game .choices button:not(.btn):not(.tile) {
    padding: 3px 4px;
    font-size: 13px;
  }
}
@media (max-width: 679px) and (max-height: 580px) {
  .clues {
    display: grid;
    grid-template-columns: min(46%, clamp(76px, 100dvh - 260px, 170px)) 1fr;
    align-items: center;
    gap: 0 8px;
    max-width: 405px;
    margin: auto;
    width: 100%;
  }
  .clues p {
    flex-direction: column;
  }
  .crop {
    grid-area: 1 / 1 / 3 / 2;
    width: 100%;
  }
}
</style>
