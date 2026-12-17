<script setup lang="ts">
import { computed, ref, shallowRef, watch } from "vue";
import { Flame, MessageCircle, X } from "lucide-vue-next";
import { connected, library, online } from "../material";
import Pack from "../Pack.vue";
import { storyDeck } from "../stories";
import excerpts from "../packs/curse.json";

type Level = "min" | "max";
type Collection = Record<Level, string[]>;
const keywords = [
  "他妈",
  "公交车",
  "你妈",
  "操",
  "屎",
  "去死",
  "快死",
  "我日",
  "逼",
  "尼玛",
  "艾滋",
  "癌症",
  "有病",
  "烦你",
  "你爹",
  "屮",
  "cnm",
];
const full = ref(false),
  busy = ref(false),
  failed = ref(false),
  retry = ref(0);
const data = shallowRef<Collection>();
const pool = computed(() => (full.value ? data.value : excerpts));
const line = ref(""),
  label = ref(""),
  input = ref(""),
  miss = ref(false);
let decks: Collection = { min: [], max: [] };
let last: Record<Level, string> = { min: "", max: "" };

function clear() {
  line.value = "";
  label.value = "";
  input.value = "";
  miss.value = false;
}

watch([full, library, online, retry], async (_, __, cleanup) => {
  clear();
  decks = { min: [], max: [] };
  last = { min: "", max: "" };
  data.value = undefined;
  busy.value = false;
  failed.value = false;
  if (!full.value || !connected.value) return;
  let active = true;
  cleanup(() => (active = false));
  busy.value = true;
  try {
    const { readTable } = await import("../tables");
    const rows = await readTable(
      "Curse/curse.db",
      "select level,text from curse where level in ('min','max') order by id",
    );
    if (!active) return;
    const result: Collection = { min: [], max: [] };
    for (const [level, text] of rows)
      if ((level === "min" || level === "max") && text)
        result[level].push(text);
    if (!result.min.length || !result.max.length)
      throw Error("Missing quote level");
    data.value = result;
  } catch {
    if (active) failed.value = true;
  } finally {
    if (active) busy.value = false;
  }
});

function draw(level: Level, reply = false) {
  if (!pool.value) return;
  clear();
  if (!decks[level].length)
    decks[level] = storyDeck(pool.value[level], last[level]);
  line.value = last[level] = decks[level].pop()!;
  label.value = reply ? "关键词反击" : level === "min" ? "骂我" : "大力骂我";
}

function respond() {
  const s = input.value.trim().toLowerCase();
  if (s === "骂我") return draw("min");
  if (s === "大力骂我") return draw("max");
  if (keywords.some((word) => s.includes(word))) return draw("max", true);
  clear();
  miss.value = true;
}
</script>
<template>
  <div class="row">
    <button :class="{ on: !full }" :aria-pressed="!full" @click="full = false">
      精选
    </button>
    <button :class="{ on: full }" :aria-pressed="full" @click="full = true">
      完整原库
    </button>
  </div>
  <template v-if="full">
    <p>原文包含粗口、侮辱和成人话题。点击下方指令才会显示。</p>
    <Pack v-if="!connected" :records="1679" />
    <p v-else-if="busy" role="status">正在读取原库…</p>
    <div v-else-if="failed" role="alert">
      <p>无法读取 Curse/curse.db。可以重试，或在插件管理中更换原包。</p>
      <button @click="retry++">重试</button>
    </div>
  </template>
  <template v-if="pool">
    <p class="hint">
      骂我 {{ pool.min.length }} 条 · 大力骂我 {{ pool.max.length }} 条
    </p>
    <div class="panel quip" aria-live="polite">
      <template v-if="line">
        <small>{{ label }}</small>
        <button class="dismiss" aria-label="收起语录" @click="clear">
          <X :size="16" />
        </button>
        <blockquote>{{ line }}</blockquote>
      </template>
      <template v-else>
        <MessageCircle :size="36" aria-hidden="true" />
        <p>
          {{
            miss
              ? "没触发反击。试试「烦你」或直接选一档。"
              : "今天想听多狠的吐槽？"
          }}
        </p>
      </template>
    </div>
    <div class="row">
      <button class="btn" @click="draw('min')">骂我</button>
      <button class="strong" @click="draw('max')">
        <Flame :size="17" aria-hidden="true" />大力骂我
      </button>
    </div>
    <p class="hint">两档分开抽，每轮不重复。</p>
    <details>
      <summary>试试关键词反击</summary>
      <p class="hint">
        输入指令或一句话，命中原版关键词时按「大力骂我」回应。输入只在本页处理。
      </p>
      <form class="row" @submit.prevent="respond">
        <input
          aria-label="对插件说一句话"
          placeholder="例如「有点烦你」"
          maxlength="160"
          v-model="input"
          autocomplete="off"
        />
        <button :disabled="!input.trim()">回应我</button>
      </form>
    </details>
  </template>
</template>
<style scoped>
.quip {
  position: relative;
  display: grid;
  place-items: center;
  align-content: center;
  min-height: 152px;
  max-width: 540px;
  margin: 16px auto;
  gap: 10px;
}
.quip small,
.quip > svg,
.strong {
  color: var(--accent);
}
blockquote {
  font-size: clamp(18px, 3vw, 23px);
  line-height: 1.7;
  white-space: pre-line;
  overflow-wrap: anywhere;
  margin: 4px 0;
  font-weight: 600;
  max-width: 100%;
}
.game button.dismiss:not(.btn):not(.tile) {
  position: absolute;
  top: 6px;
  right: 6px;
  border: 0;
  padding: 10px;
  background: transparent;
}
.game button.strong:not(.btn):not(.tile) {
  color: var(--accent);
  border-color: var(--accent);
  display: inline-flex;
  gap: 5px;
  align-items: center;
}
details {
  margin: 20px auto;
  max-width: 480px;
}
summary {
  cursor: pointer;
}
form input {
  min-width: 130px;
  flex: 1;
}
</style>
