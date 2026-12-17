<script setup lang="ts">
import { ref, shallowRef, computed, watch } from "vue";
import init from "sql.js";
import wasm from "sql.js/dist/sql-wasm.wasm?url";
import { readFile, library, online } from "../material";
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
  cpstory: ["CpStory/cp.db", "select story,gong,shou from cp_story"],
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
function draw() {
  const pool = filtered.value;
  if (!pool.length) return;
  if (id === "kuji") {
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
async function sqlite() {
  const response = await fetch(wasm);
  if (!response.ok) throw Error();
  return init({ wasmBinary: await response.arrayBuffer() });
}
let version = 0;
async function open() {
  const n = ++version;
  busy.value = true;
  error.value = false;
  rows.value = [];
  current.value = undefined;
  try {
    const [SQL, data] = await Promise.all([sqlite(), readFile(file)]);
    if (n !== version) return;
    const db = new SQL.Database(new Uint8Array(await data.arrayBuffer()));
    try {
      if (n !== version) return;
      db.exec("PRAGMA trusted_schema=OFF; PRAGMA query_only=ON");
      rows.value = db
        .exec(sql)[0]
        .values.map((row) => row.map((s) => String(s ?? "").trim()));
    } finally {
      db.close();
    }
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
  if (id === "cpstory") {
    const names = new Map([
      ["<攻>", a.value],
      ["<受>", b.value],
      [x, a.value],
      [y, b.value],
    ]);
    const pattern = [...names.keys()]
      .filter(Boolean)
      .map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|");
    return s.replace(new RegExp(pattern, "g"), (key) => names.get(key)!);
  }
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
    <p>原库共 {{ rows.length }} 条 · 内容保留原文</p>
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
