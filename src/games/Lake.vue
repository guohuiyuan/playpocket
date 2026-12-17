<script setup lang="ts">
import { computed, ref, onUnmounted } from "vue";
import { catchTier, reelPosition } from "../play";
import { load, save, pick } from "../core";
const fish = [
  "🐟 银鲫",
  "🐠 蓝鳍鱼",
  "🐡 河豚",
  "🦐 红虾",
  "🦀 湖蟹",
  "🐙 章鱼",
  "🦑 鱿鱼",
  "🦞 龙虾",
  "🐬 白海豚",
  "🐋 星鲸",
];
const state = ref(
  load("fish-v1", {
    coins: 0,
    level: 1,
    bag: fish.map(() => 0),
    best: fish.map(() => 0),
  }),
);
const phase = ref(0),
  info = ref("点击抛竿，等鱼咬钩再收线。");
const total = computed(() => state.value.bag.reduce((a, b) => a + b, 0));
let timer: number;
const streak = ref(0),
  bestStreak = ref(load("fish-best-streak", 0)),
  pos = ref(0);
let frame = 0,
  biteTime = 0;
function tick() {
  pos.value = reelPosition(performance.now() - biteTime);
  frame = requestAnimationFrame(tick);
}
onUnmounted(() => {
  clearTimeout(timer);
  cancelAnimationFrame(frame);
});
function persist() {
  if (!save("fish-v1", state.value)) info.value += "（仅本次有效）";
}
function cast() {
  if (!phase.value) {
    phase.value = 1;
    info.value = "水里有动静了…";
    timer = window.setTimeout(
      () => {
        phase.value = 2;
        info.value = "在绿色区域收线，提升稀有鱼概率！";
        biteTime = performance.now();
        tick();
        timer = window.setTimeout(() => {
          phase.value = 0;
          cancelAnimationFrame(frame);
          streak.value = 0;
          info.value = "鱼跑了，连钓中断";
        }, 3500);
      },
      900 + Math.random() * 1900,
    );
    return;
  }
  clearTimeout(timer);
  if (phase.value === 1) {
    streak.value = 0;
    info.value = "收得太快啦，再等一等";
    phase.value = 0;
    return;
  }
  phase.value = 0;
  cancelAnimationFrame(frame);
  const perfect = pos.value >= 35 && pos.value <= 65;
  const tier = catchTier(
    Math.random(),
    state.value.level,
    perfect,
    streak.value,
  );
  const i = pick(
    [
      [0, 1, 2, 3, 4],
      [5, 6, 7],
      [8, 9],
    ][tier],
  );
  streak.value++;
  if (streak.value > bestStreak.value) {
    bestStreak.value = streak.value;
    save("fish-best-streak", streak.value);
  }
  const kg = Math.round((0.4 + Math.random() * 4) * (i + 1) * 10) / 10;
  info.value =
    (perfect ? "完美收线！" : "") +
    ["钓到 ", "稀有！", "传说！"][tier] +
    fish[i] +
    " · " +
    kg +
    " kg" +
    (!state.value.best[i] ? "　新发现！" : "");
  state.value.bag[i]++;
  state.value.best[i] = Math.max(kg, state.value.best[i]);
  persist();
}
function sell() {
  let amount = 0;
  state.value.bag.forEach((n, i) => (amount += n * (i + 2)));
  state.value.coins += amount;
  state.value.bag.fill(0);
  info.value = "卖出鱼获，收入 " + amount + " 金币";
  persist();
}
function upgrade() {
  state.value.coins -= state.value.level * 10;
  state.value.level++;
  info.value = "鱼竿升级，稀有鱼更容易上钩了";
  persist();
}
</script>
<template>
  <p>
    鱼竿 Lv.{{ state.level }}　·　金币 {{ state.coins }}　·　背包 {{ total }}
  </p>
  <div class="pond">
    <img src="/lake.svg" alt="小猫钓鱼" /><span v-if="phase">{{
      phase === 1 ? "🫧" : "❗"
    }}</span>
  </div>
  <div class="meter" aria-hidden="true">
    <span v-if="phase === 2" :style="{ left: pos + '%' }"></span>
  </div>
  <p aria-live="polite">{{ info }}</p>
  <div class="row">
    <button class="btn" @click="cast">
      {{ ["抛竿", "提前收线", "立即收线"][phase] }}</button><button
      @click="sell"
      :disabled="!total || !!phase"
    >
      出售全部</button
    ><button
      v-if="state.level < 5"
      :disabled="state.coins < state.level * 10 || !!phase"
      @click="upgrade"
    >
      升级 · {{ state.level * 10 }} 金币
    </button>
  </div>
  <p class="hint">
    连续钓获 {{ streak }} 次 · 最佳 {{ bestStreak }} 次 · 连钓越久，稀有鱼越多
  </p>
  <h3>鱼获图鉴 {{ state.best.filter(Boolean).length }} / 10</h3>
  <div class="book">
    <div v-for="(f, i) in fish">
      {{ state.best[i] ? f : "？" }}<br /><small v-if="state.best[i]"
        >最大 {{ state.best[i] }} kg<br />背包 {{ state.bag[i] }} 条</small
      >
    </div>
  </div>
</template>
<style scoped>
.meter {
  position: relative;
  height: 12px;
  border-radius: 10px;
  background: linear-gradient(
    90deg,
    #f4a9b6 0%,
    #ffce85 35%,
    #39bb8b 35% 65%,
    #ffce85 65%,
    #f4a9b6
  );
  margin: 20px 5% 14px;
}
.meter span {
  position: absolute;
  top: -6px;
  width: 7px;
  height: 24px;
  transform: translateX(-50%);
  background: #342345;
  border: 1px solid white;
  border-radius: 6px;
  box-shadow: 0 1px 4px #0005;
}
.pond {
  position: relative;
  overflow: hidden;
  border-radius: 16px;
  background: #bdeee0;
}
.pond img {
  width: 100%;
  display: block;
}
.pond span {
  position: absolute;
  font-size: 36px;
  left: 25%;
  bottom: 30%;
  animation: bob 0.45s alternate infinite;
}
@keyframes bob {
  to {
    transform: translateY(-12px);
  }
}
.book {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(102px, 1fr));
  gap: 8px;
}
.book div {
  background: #edf6f5;
  padding: 12px 4px;
  border-radius: 12px;
}
.book small {
  font-size: 11px;
}
</style>
