<script setup lang="ts">
import { ref, shallowRef, computed, watch } from "vue";
import { cpTable, readTable } from "../tables";
import { normalizeStory, castStory, storyDeck } from "../stories";
import excerpts from "../packs/stories.json";
import Pack from "../Pack.vue";
import { library, online, connected } from "../material";
import { dateKey, pick, load, save } from "../core";
const { id } = defineProps<{ id: string }>();
const tables: Record<string, [string, string]> = {
  kuji: ["Omikuji/kuji.db", "select text from kuji order by id"],
  funny: ["Funny/jokes.db", "select text from jokes"],
  hitokoto: [
    "Hitokoto/hitokoto.db",
    'select hitokoto,"from",from_who from hitokoto',
  ],
  xhstext: ["Xhstext/xhstext.db", "select text,label from all_texts"],
  cpstory: [...cpTable],
  tiangou: ["Tiangou/tiangou.db", "select text from tiangou"],
  bookreview: ["BookReview/bookreview.db", "select bookreview from bookreview"],
  jptingroom: [
    "Jptingroom/item.db",
    "select title,category,intro,content from item",
  ],
};
const [file, sql] = tables[id];
const a = ref("小春"),
  b = ref("小夏"),
  q = ref(""),
  tag = ref("捧场");
const rows = shallowRef<string[][]>([]),
  current = shallowRef<string[]>(),
  busy = ref(false),
  error = ref(false);
const filtered = computed(() =>
  rows.value.filter((x) =>
    id === "xhstext"
      ? x[1] === tag.value
      : !q.value.trim() || x.join(" ").includes(q.value.trim()),
  ),
);
let deck: string[] = [];
function draw() {
  const pool = filtered.value;
  if (!pool.length) return;
  if (id === "cpstory") {
    if (!deck.length)
      deck = storyDeck(pool.map(normalizeStory), current.value?.[0]);
    current.value = [deck.pop()!];
  } else if (id === "kuji") {
    const date = dateKey(),
      old = load("kuji", { date: "", index: 0 });
    if (date !== old.date) {
      old.index = Math.floor(Math.random() * pool.length);
      old.date = date;
      save("kuji", old);
    }
    current.value = pool[old.index % pool.length];
  } else
    current.value =
      pool.length === 1
        ? pool[0]
        : pick(pool.filter((x) => x !== current.value));
}
watch([tag, q], () => (current.value = undefined));
let version = 0;
async function open() {
  const n = ++version;
  busy.value = true;
  error.value = false;
  rows.value = [];
  current.value = undefined;
  deck = [];
  if (id === "cpstory" && !connected.value) {
    rows.value = excerpts.map((s) => [s]);
    busy.value = false;
    return;
  }
  try {
    const data = await readTable(file, sql);
    if (n === version) rows.value = data;
  } catch {
    if (n === version) error.value = true;
  } finally {
    if (n === version) busy.value = false;
  }
}
watch([library, online], open, { immediate: true });
const text = computed(() => {
  const [s, x, y, z] = current.value || [];
  if (!s) return "";
  if (id === "cpstory") return castStory(s, a.value, b.value);
  if (id === "funny") return s.replaceAll("%name", () => a.value);
  if (id === "hitokoto")
    return [s, x ? "——《" + x + "》" : "", y].filter(Boolean).join("\n");
  if (id === "jptingroom") return [s, x, y, z].filter(Boolean).join("\n\n");
  return s;
});
</script>
<template>
  <p v-if="busy">正在打开原版资料库…</p>
  <div v-else-if="error" class="panel">
    <p>无法读取 {{ file }}，可在插件管理中换成本地 ZIP。</p>
    <button @click="open">重试</button>
  </div>
  <template v-else>
    <template v-if="id === 'cpstory' && !connected">
      <p>原库精选 {{ rows.length }} 条 · 填入两个名字，抽一段短文。</p>
      <Pack :records="419" />
    </template>
    <p v-else>原库共 {{ rows.length }} 条 · 内容保留原文</p>
    <p v-if="id === 'cpstory'" class="hint">
      完整原库部分内容涉及成人话题。每轮抽完前不重复。
    </p>
    <div class="row" v-if="id === 'cpstory' || id === 'funny'">
      <input aria-label="第一位" maxlength="20" v-model="a" /><input
        v-if="id === 'cpstory'"
        aria-label="第二位"
        maxlength="20"
        v-model="b"
      />
    </div>
    <div class="row" v-if="id === 'xhstext'">
      <button
        v-for="s in ['捧场', '有梗']"
        :class="{ on: tag === s }"
        @click="tag = s"
      >
        {{ s }}
      </button>
    </div>
    <div
      v-if="['bookreview', 'jptingroom', 'hitokoto'].includes(id)"
      class="row"
    >
      <input
        type="search"
        aria-label="搜原文"
        placeholder="输入关键词"
        v-model="q"
        maxlength="40"
      /><span>匹配 {{ filtered.length }} 条</span>
    </div>
    <button class="btn" :disabled="!filtered.length" @click="draw">
      {{ id === "kuji" ? "求今日签" : current ? "再抽一次" : "随机抽取" }}
    </button>
    <div class="panel" v-if="current">
      <p style="text-align: left; white-space: pre-line; line-height: 1.9">
        {{ text }}
      </p>
    </div>
    <p v-if="id === 'kuji'">仅供娱乐，今天再抽仍是同一签。</p></template
  >
</template>
