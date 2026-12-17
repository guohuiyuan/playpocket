<script setup lang="ts">
import { ref, onUnmounted } from "vue";
import questions from "../packs/question.json";
import actions from "../packs/action.json";
import { pick, shuffle } from "../core";
const pools = [questions, actions],
  decks = pools.map((x) => shuffle(x));
const active = ref<(typeof questions)[number]>(),
  kind = ref(0),
  count = ref(0),
  seconds = ref(0),
  players = ref(3),
  round = ref(0);
let timer: number;
function draw(i: number) {
  clearInterval(timer);
  seconds.value = 0;
  kind.value = i;
  if (!decks[i].length) decks[i] = shuffle(pools[i]);
  active.value = decks[i].pop();
}
function start() {
  seconds.value = 20;
  timer = window.setInterval(() => {
    if (--seconds.value <= 0) draw(pick([0, 1]));
  }, 1000);
}
function next(ok: boolean) {
  if (ok) count.value++;
  round.value++;
  active.value = undefined;
}
onUnmounted(() => clearInterval(timer));
</script>
<template>
  <p>
    {{ questions.length }} 道真心话 · {{ actions.length }} 个大冒险 ·
    每组抽完再洗牌
  </p>
  <label
    >人数
    <select v-model="players" :disabled="!!active || !!seconds">
      <option v-for="n in 11" :value="n + 1">{{ n + 1 }}</option>
    </select></label
  >
  <div class="panel">
    <p>玩家 {{ (round % players) + 1 }}　·　全场完成 {{ count }} 次</p>
    <template v-if="active"
      ><p>{{ kind ? "大冒险" : "真心话" }} · {{ active.tags.join(" / ") }}</p>
      <h3>{{ active.name }}</h3>
      <p>{{ active.des }}</p>
      <div class="row">
        <button @click="next(false)">饶恕</button
        ><button class="btn" @click="next(true)">挑战完成</button>
      </div></template
    >
    <template v-else
      ><h3>{{ seconds ? seconds + " 秒后自动抽题" : "这次选哪个？" }}</h3>
      <div class="row">
        <button @click="draw(0)">真心话</button
        ><button @click="draw(1)">大冒险</button>
      </div>
      <button v-if="!seconds" class="btn" @click="start">来点乐子</button
      ><button v-else @click="draw(pick([0, 1]))">现在随机</button></template
    >
  </div>
  <p>可以随时跳过。把手机交给下一位，继续玩。</p>
</template>
