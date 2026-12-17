<script setup lang="ts">
import { computed, ref, shallowRef, watch } from "vue";
import { pick } from "../core";
import { library, online, connected } from "../material";
import Pack from "../Pack.vue";
import {
  roles,
  groups,
  stories,
  castStory,
  normalizeStory,
  storyDeck,
} from "../stories";
defineProps<{ restricted: boolean }>();
const a = ref("橘猫"),
  b = ref("水獭");
const category = ref("全部"),
  full = computed(() => category.value === "完整原库");
const raw = shallowRef<string[]>([]),
  busy = ref(false),
  error = ref(false),
  reload = ref(0);
const pool = computed(() =>
  full.value
    ? [...new Set(raw.value)]
    : stories
        .filter((s) => category.value === "全部" || category.value === s.group)
        .map((s) => s.text),
);
const remaining = ref<string[]>([]),
  history = ref<string[]>([]),
  cursor = ref(-1);
const current = computed(() => history.value[cursor.value]);
const group = computed(() =>
  full.value
    ? "完整原库"
    : stories.find((x) => x.text === current.value)?.group,
);
watch([library, online, full, reload], async (_, __, clear) => {
  let live = true;
  clear(() => (live = false));
  raw.value = [];
  busy.value = false;
  error.value = false;
  if (!full.value || !connected.value) return;
  if (import.meta.env.MODE === "bilibili" || import.meta.env.MODE === "douyin")
    return;
  busy.value = true;
  try {
    const { readTable, cpTable } = await import("../tables");
    const rows = await readTable(...cpTable);
    if (!rows.length) throw Error();
    if (live) raw.value = rows.map(normalizeStory);
  } catch {
    if (live) error.value = true;
  } finally {
    if (live) busy.value = false;
  }
});
watch(pool, () => {
  remaining.value = [];
  history.value = [];
  cursor.value = -1;
});
function next() {
  if (!pool.value.length) return;
  if (cursor.value < history.value.length - 1) {
    cursor.value++;
    return;
  }
  if (!remaining.value.length)
    remaining.value = storyDeck(pool.value, current.value);
  history.value.push(remaining.value.pop()!);
  if (history.value.length > 100) history.value.shift();
  cursor.value = history.value.length - 1;
}
function swap() {
  [a.value, b.value] = [b.value, a.value];
}
function randomPair() {
  const first = pick(roles.filter((x) => x !== a.value));
  const second = pick(roles.filter((x) => x !== first && x !== b.value));
  a.value = first;
  b.value = second;
  if (!current.value) next();
}
</script>
<template>
  <div class="row cast">
    <select v-model="a" aria-label="第一位角色">
      <option v-for="r in roles" :disabled="r === b">{{ r }}</option>
    </select>
    <button aria-label="交换角色" @click="swap()">⇄</button>
    <select v-model="b" aria-label="第二位角色">
      <option v-for="r in roles" :disabled="r === a">{{ r }}</option>
    </select>
    <button @click="randomPair">随机搭档</button>
  </div>
  <div class="row">
    <label
      >故事库
      <select v-model="category" aria-label="故事库">
        <option value="全部">内置全部 · {{ stories.length }} 篇</option>
        <option v-for="name of groups" :value="name">
          {{ name }} · {{ stories.filter((x) => x.group === name).length }} 篇
        </option>
        <option v-if="!restricted" value="完整原库">完整原库 · CP 短打</option>
      </select></label
    >
  </div>
  <template v-if="full">
    <p class="hint">原库保留上游文案，部分涉及成人话题。</p>
    <Pack story v-if="!connected && !restricted" />
    <p v-else-if="busy">正在读取原库…</p>
    <p v-else-if="error">
      素材读取失败，仍可选择内置故事。 <button @click="reload++">重试</button>
    </p>
    <p v-else-if="raw.length" class="hint">
      原库 {{ raw.length }} 条 · 去重后 {{ pool.length }} 篇
    </p>
  </template>
  <template v-if="pool.length">
    <div class="panel tale" aria-live="polite">
      <template v-if="current">
        <small>{{ group }} · {{ a }} 和 {{ b }}</small>
        <h3>{{ castStory(current, a, b) }}</h3>
      </template>
      <template v-else>
        <div class="large">📖</div>
        <p>{{ a }} 和 {{ b }} 会遇见什么？</p>
        <p class="hint" v-if="category === '全部'">
          内置 30 篇故事和 20 篇原库精选
        </p>
      </template>
    </div>
    <div class="row">
      <button v-if="cursor > 0" @click="cursor--">上一篇</button>
      <button class="btn" @click="next">
        {{
          !current
            ? "生成故事"
            : cursor < history.length - 1
              ? "下一篇"
              : "再来一篇"
        }}
      </button>
    </div>
    <p class="hint">
      {{
        current
          ? remaining.length
            ? "本轮还剩 " + remaining.length + " 篇"
            : "本轮已读完，再抽将重新洗牌"
          : "同一组故事抽完前不重复"
      }}
      · 换角色可重演故事
    </p>
  </template>
</template>
<style scoped>
.tale {
  padding: clamp(16px, 4vw, 30px);
}
.tale h3 {
  font-size: clamp(17px, 2.2vw, 21px);
  line-height: 1.9;
  font-weight: 500;
  text-align: left;
  white-space: pre-line;
  max-width: 28em;
  margin: 14px auto 0;
}
.tale small {
  color: var(--accent);
  font-weight: bold;
  letter-spacing: 0.06em;
}
.cast select {
  min-width: 86px;
}
</style>
