<script setup lang="ts">
import { computed, ref, watch, onUnmounted, shallowRef } from "vue";
import { shuffle, load, save } from "../core";
import {
  connected,
  index,
  readFile,
  readImage,
  library,
  online,
} from "../material";
import poems from "../packs/poems.json";
import Pack from "../Pack.vue";
const props = defineProps<{ restricted: boolean }>();
type Role = { name: string; work: string; path: string };
const poets = poems.map((p) => ({
  name: p.sakusya,
  work: p.kami,
  path: "./hyaku/" + p.no + ".jpg",
}));
const game = shallowRef<Role[]>([]),
  local = shallowRef<Role[]>([]);
let archive: Awaited<ReturnType<typeof index>> | undefined;
const mode = ref("歌牌人物"),
  error = ref(""),
  photo = ref(""),
  hint = ref(false),
  ready = ref(false);
const source = computed(() =>
  mode.value === "歌牌人物"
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
let limit = 0,
  token = 0,
  objectURL = "";
function clear() {
  token++;
  ready.value = false;
  photo.value = "";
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
  hint.value = false;
  out.value = "";
  error.value = "";
  seconds.value = 120;
  question.value = undefined;
  const q = shuffle(source.value.filter((v) => v !== last))[0];
  if (!q) return;
  question.value = q;
  options.value = shuffle([
    q,
    ...shuffle(source.value.filter((x) => x.name !== q.name)).slice(0, 3),
  ]);
  try {
    if (mode.value === "歌牌人物") photo.value = q.path;
    else {
      const blob =
        mode.value === "原包角色"
          ? await readImage(q.path)
          : await readFile(q.path, archive);
      if (id !== token) return;
      photo.value = objectURL = URL.createObjectURL(blob);
    }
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
        mode.value = "歌牌人物";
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
        mode.value = "原包角色";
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
function answer(s: string) {
  if (!ready.value || out.value || !s.trim() || wrong.value.includes(s.trim()))
    return;
  if (s.trim() === question.value?.name) finish("答对了");
  else {
    wrong.value.push(s.trim());
    guess.value = "";
    if (wrong.value.length === 3) finish("机会用完了");
  }
}
</script>
<template>
  <p>
    从局部猜名字，每题 120 秒、三次机会。连对 {{ streak }} · 最佳 {{ best }}
  </p>
  <div class="row">
    <button
      v-for="s in restricted
        ? ['歌牌人物']
        : ['歌牌人物', '原包角色', '我的图库']"
      :class="{ on: mode === s }"
      @click="mode = s"
    >
      {{ s }}
    </button>
  </div>
  <Pack v-if="mode === '原包角色' && !connected && !restricted" />
  <label v-if="mode === '我的图库' && !restricted"
    >导入 ZIP · 至少四张 [作品]角色名.png<input
      type="file"
      accept=".zip"
      @change="upload"
  /></label>
  <p v-if="error" role="alert">{{ error }}</p>
  <template v-if="question">
    <div class="crop" :class="{ strip: mode === '原包角色' }">
      <img
        v-if="photo"
        :key="photo"
        :src="photo"
        :style="{
          transform:
            'scale(' +
            (out
              ? 1
              : Math.max(1.25, 3 - wrong.length * 0.65 - (hint ? 0.65 : 0))) +
            ')',
        }"
        alt="猜一猜"
        @load="
          ready = true;
          limit = Date.now() + 120000;
        "
        @error="error = '无法显示这张图片'"
      />
    </div>
    <template v-if="!out">
      <p>
        {{ seconds }} 秒 · 还可答 {{ 3 - wrong.length }} 次
        <button @click="hint = true">提示</button>
      </p>
      <p v-if="hint || wrong.length || seconds <= 15">
        {{ question.work }} · {{ question.name.length }} 字
      </p>
      <div class="choices">
        <button
          v-for="r of options"
          :disabled="!ready || wrong.includes(r.name)"
          @click="answer(r.name)"
        >
          {{ r.name }}
        </button>
      </div>
      <form v-if="!restricted" @submit.prevent="answer(guess)" class="row">
        <input
          aria-label="角色名"
          v-model="guess"
          placeholder="也可以自己填"
          maxlength="48"
        /><button :disabled="!ready">提交</button>
      </form>
    </template>
    <h3 v-else>{{ out }} · {{ question.name }}</h3>
    <button class="btn" @click="next">{{ out ? "下一题" : "跳过" }}</button>
  </template>
</template>
<style scoped>
.crop {
  width: min(100%, 235px);
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 18px;
  margin: auto;
  background: var(--wash);
}
.crop img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transform-origin: 50% 36%;
}
.strip img {
  width: 44%;
  object-fit: cover;
  transform-origin: 50% 32%;
}
.choices {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  max-width: 420px;
  margin: 12px auto;
}
.choices button {
  overflow-wrap: anywhere;
}
</style>
