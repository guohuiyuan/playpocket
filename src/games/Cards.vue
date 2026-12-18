<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { pick, load, save, shuffle, dateKey } from "../core";
import deck from "../packs/tarot.json";
import formations from "../packs/spreads.json";
import alternate from "../packs/another.json";
import signs from "../packs/fortune.json";
import FortuneImage from "./FortuneImage.vue";
import Original from "../Original.vue";
import themes from "../packs/themes.json";
import { online, library } from "../material";
const { id } = defineProps<{ id: string }>();
const packs = computed(() =>
  online.value
    ? themes
    : [...library.value.keys()].filter(
        (x) => x.startsWith("Fortune/") && x.endsWith(".zip"),
      ),
);
const pack = ref(""),
  line = ref(""),
  original = ref(""),
  variation = ref(0);
const byLine = new Map(signs.map((x) => [x.title + " · " + x.content, x]));
const signTexts = [...byLine.keys()];
const card = computed(() => byLine.get(line.value));
let remaining: string[] = [];
function change() {
  if (!remaining.length)
    remaining = shuffle(
      signTexts.filter((s) => s !== line.value && s !== original.value),
    );
  line.value = remaining.pop()!;
  variation.value++;
}
function restore() {
  line.value = original.value;
  variation.value = 0;
}
watch(packs, (p) => (pack.value = p[0] || ""), { immediate: true });
function daily() {
  const date = dateKey(),
    old = load("daily", { date: "", line: "" }),
    current =
      old.date === date && byLine.has(old.line) ? old.line : pick(signTexts);
  original.value = current;
  save("daily", { date, line: current });
  restore();
}
const form = ref<keyof typeof formations>("圣三角"),
  scope = ref("全部"),
  pool = computed(() =>
    scope.value === "全部"
      ? deck
      : scope.value === "大阿卡纳"
        ? deck.slice(0, 22)
        : deck.slice(22),
  );
const labels = computed(() => formations[form.value]);
const hand = ref<{ card: string[]; rev: boolean }[]>([]);
watch([scope, form], () => (hand.value = []));
function draw() {
  hand.value = shuffle(pool.value)
    .slice(0, labels.value.length)
    .map((card) => ({ card, rev: Math.random() < 0.5 }));
}
function path(card: string[], rev: boolean) {
  return "Tarot/" + (rev ? "Reverse/" : "") + card[3];
}
const info = ref<{
  date: string;
  score: number;
  index: number;
  rev: boolean;
}>();
function reveal() {
  const date = dateKey(),
    old = load("another", {
      date,
      score: Math.floor(Math.random() * 100),
      index: Math.floor(Math.random() * alternate.length),
      rev: Math.random() < 0.5,
    });
  if (old.date !== date) {
    old.date = date;
    old.score = Math.floor(Math.random() * 100);
    old.index = Math.floor(Math.random() * alternate.length);
    old.rev = Math.random() < 0.5;
  }
  info.value = old;
  save("another", old);
}
const alt = computed(() => alternate[info.value?.index ?? 0]);
const normal = (s: string) =>
  s.split("(")[0].replace("皇后", "王后").replace("节欲", "节制");
const match = computed(() =>
  deck.find((x) => normal(x[0]) === normal(alt.value.name))!,
);
</script>
<template>
  <template v-if="id === 'today'"
    ><div class="panel">
      <p>{{ dateKey() }} · {{ variation ? "随机签" : "今日签" }}</p>
      <select v-if="packs.length" aria-label="御签主题" v-model="pack">
        <option v-for="p in packs" :value="p">{{ p.slice(8, -4) }}</option>
      </select>
      <FortuneImage
        v-if="card"
        :card="card"
        :index="signs.indexOf(card)"
        :path="pack"
        :variation="variation"
      />
      <div v-else class="large">🌤️</div>
      <h3 aria-live="polite">{{ line || "今天，给自己一点时间" }}</h3>
    </div>
    <button v-if="!line" class="btn" @click="daily">打开今日心情卡</button>
    <div v-else class="row">
      <button class="btn" @click="change">随机换一签</button>
      <button v-if="variation" @click="restore">回到今日签</button>
    </div>
  </template>
  <template v-else-if="id === 'anotherfortune'">
    <div class="panel">
      <p>{{ dateKey() }} · 每天一次</p>
      <template v-if="info"
        ><h3>
          今日人品值 {{ info.score }} ·
          {{
            info.score <= 20
              ? "小凶"
              : info.score < 50
                ? "小吉"
                : info.score < 90
                  ? "中吉"
                  : "吉"
          }}
        </h3>
        <Original :path="path(match, info.rev)" :alt="alt.name" /><strong
          >{{ alt.name }} · {{ info.rev ? "逆位" : "正位" }}</strong
        >
        <p>
          {{ info.rev ? alt.info.reverseDescription : alt.info.description }}
        </p></template
      >
      <button v-else class="btn" @click="reveal">测今日人品</button>
    </div></template
  >
  <template v-else
    ><div class="row">
      <select v-model="form" aria-label="牌阵">
        <option v-for="(_, name) in formations">{{ name }}</option>
      </select>
      <select v-model="scope" aria-label="牌组">
        <option>全部</option>
        <option>大阿卡纳</option>
        <option>小阿卡纳</option>
      </select>
    </div>
    <p>从 {{ pool.length }} 张中抽 {{ labels.length }} 张 · 含正逆位</p>
    <div class="spread">
      <div v-for="(label, i) in labels">
        <small>{{ label }}</small>
        <template v-if="hand[i]"
          ><Original
            :path="path(hand[i].card, hand[i].rev)"
            :alt="hand[i].card[0]"
          /><strong
            >{{ hand[i].card[0] }} · {{ hand[i].rev ? "逆位" : "正位" }}</strong
          ><span>{{ hand[i].card[hand[i].rev ? 2 : 1] }}</span></template
        ><strong v-else>✦</strong>
      </div>
    </div>
    <button class="btn" @click="draw">
      {{ labels.length === 3 ? "抽三张牌" : "抽取牌阵" }}
    </button></template
  >
  <p>仅供娱乐</p>
</template>
<style scoped>
.spread {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 155px), 1fr));
  gap: 12px;
  margin: 16px 0;
}
.spread div {
  border: 4px double #f3d9a7;
  background: linear-gradient(145deg, #373062, #635486);
  padding: 16px 10px;
  color: white;
  border-radius: 17px;
  display: grid;
  align-content: center;
  gap: 10px;
  min-height: 130px;
}
.spread strong {
  font-size: 17px;
  color: #ffdf9c;
}
.spread span {
  font-size: 14px;
}
.spread :deep(img) {
  width: 100%;
}
</style>
