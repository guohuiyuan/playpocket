<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { connected, library, online } from "../material";
import { readTable } from "../tables";
import { load, save, shuffle } from "../core";
import excerpts from "../packs/essays.json";
import Pack from "../Pack.vue";
const mine = ref(load<string[]>("essays", [])),
  draft = ref(""),
  full = ref(false),
  data = ref<string[]>([]),
  special = ref(""),
  busy = ref(false),
  error = ref("");
const current = ref(""),
  mode = ref("精选");
const list = computed(() =>
  mode.value === "我的"
    ? mine.value
    : mode.value === "完整原库"
      ? data.value
      : excerpts,
);
let deck: string[] = [];
watch(
  [mode, list],
  () => {
    current.value = "";
    deck = [];
  },
  { flush: "sync" },
);
watch([library, online, full], async (_, __, cleanup) => {
  let active = true;
  cleanup(() => (active = false));
  data.value = [];
  special.value = "";
  busy.value = false;
  error.value = "";
  if (!full.value || !connected.value) return;
  busy.value = true;
  try {
    const rows = await readTable(
      "Diana/text.db",
      "select data, id=-3802576048116006195 from text order by rowid",
    );
    if (active) {
      data.value = rows.map((r) => r[0]);
      special.value = rows.find((r) => r[1] === "1")?.[0] ?? "";
    }
  } catch {
    if (active) error.value = "原库未能读取，请重新连接素材。";
  } finally {
    if (active) busy.value = false;
  }
});
function draw() {
  if (!deck.length) deck = shuffle(list.value);
  current.value = deck.pop() ?? "";
}
function add() {
  const s = draft.value.trim();
  if (!s) return;
  const next = [s, ...mine.value.filter((x) => x !== s)];
  if (!save("essays", next)) {
    error.value = "无法写入本机存储";
    return;
  }
  mine.value = next;
  draft.value = "";
  current.value = s;
}
</script>
<template>
  <div class="row">
    <button
      v-for="s of ['精选', '完整原库', '我的']"
      :class="{ on: s === mode }"
      @click="
        mode = s;
        full = s === '完整原库';
      "
    >
      {{ s }}
    </button>
  </div>
  <template v-if="full"
    ><p>原文含成人话题和冒犯性内容，按需阅读。</p>
    <Pack v-if="!connected" />
    <p v-if="busy">正在打开原库…</p></template
  >
  <template v-if="mode === '我的'">
    <textarea
      maxlength="14000"
      aria-label="我的小作文"
      placeholder="写一篇小作文，只保存在此浏览器"
      v-model="draft"
    ></textarea
    ><button :disabled="!draft.trim()" @click="add">
      保存到本机
    </button></template
  >
  <p role="alert" v-if="error">{{ error }}</p>
  <template v-if="list.length"
    ><p>{{ mode }}共 {{ list.length }} 条</p>
    <div class="row">
      <button class="btn" @click="draw">随机小作文</button
      ><button v-if="full && special" @click="current = special">发大病</button>
    </div>
    <div v-if="current" class="panel essay">{{ current }}</div></template
  >
</template>
<style scoped>
.essay {
  text-align: left;
  white-space: pre-line;
  line-height: 1.95;
  max-width: 35em;
  margin: 16px auto;
}
</style>
