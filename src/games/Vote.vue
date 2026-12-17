<script setup lang="ts">
import { computed, ref, onUnmounted } from "vue";
import { voteChoices } from "../rules";
defineProps<{ restricted: boolean }>();
const sets = [
  "火锅还是烧烤还是披萨",
  "猫派还是狗派",
  "看电影还是逛公园还是唱歌",
  "早起还是熬夜",
];
const raw = ref(sets[0]),
  items = computed(() => voteChoices(raw.value)),
  players = ref(3),
  votes = ref<number[]>([]),
  stage = ref("setup"),
  remaining = ref(60);
const results = computed(() =>
  items.value
    .map((text, i) => ({ text, n: votes.value.filter((v) => v === i).length }))
    .sort((a, b) => b.n - a.n),
);
let timer: number, end: number;
function finish() {
  clearInterval(timer);
  stage.value = "end";
}
function start() {
  stage.value = "vote";
  votes.value = [];
  remaining.value = 60;
  end = Date.now() + 60000;
  timer = window.setInterval(() => {
    remaining.value = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    if (!remaining.value) finish();
  }, 500);
}
function cast(i: number) {
  votes.value.push(i);
  if (votes.value.length === players.value) return finish();
  stage.value = "pass";
  end = Date.now() + 60000;
  remaining.value = 60;
}
onUnmounted(() => clearInterval(timer));
</script>
<template>
  <template v-if="stage === 'setup'">
    <p>一人一票，投完把屏幕交给下一位。60 秒无人投票自动结束。</p>
    <div class="row">
      <button v-for="s in sets" :class="{ on: raw === s }" @click="raw = s">
        {{ s }}
      </button>
    </div>
    <textarea
      v-if="!restricted"
      v-model="raw"
      aria-label="投票选项"
      maxlength="400"
      placeholder="用「还是」、逗号或换行分隔，最多 20 项"
    />
    <div class="row">
      <label
        >人数
        <select v-model="players">
          <option v-for="n in 19" :value="n + 1">{{ n + 1 }}</option>
        </select></label
      ><button class="btn" :disabled="items.length < 2" @click="start">
        开始投票
      </button>
    </div></template
  >
  <div v-else-if="stage === 'end'" class="panel">
    <h3>投票结果 · {{ votes.length }} 票</h3>
    <p v-for="r in results">
      {{ r.text }}　{{ r.n }} 票<br /><progress
        :value="r.n"
        :max="votes.length || 1"
      />
    </p>
    <button @click="stage = 'setup'">新建投票</button>
  </div>
  <div v-else class="panel">
    <p>已投 {{ votes.length }} / {{ players }} · 剩余 {{ remaining }} 秒</p>
    <template v-if="stage === 'vote'"
      ><h3>第 {{ votes.length + 1 }} 位，请投票</h3>
      <div class="row">
        <button v-for="(x, i) in items" @click="cast(i)">{{ x }}</button>
      </div></template
    >
    <template v-else
      ><h3>已记录，请传给下一位</h3>
      <button class="btn" @click="stage = 'vote'">轮到我了</button></template
    >
    <p><button @click="finish">提前结束</button></p>
  </div>
</template>
