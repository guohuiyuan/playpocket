<script setup lang="ts">
import { computed, ref, onUnmounted, watch } from "vue";
import { pick, save, load } from "../core";
const hour = 3600000,
  now = ref(Date.now()),
  hours = ref(1);
const c = ref(
  load("cybercat-v1", {
    name: "",
    coins: 50,
    food: 5,
    mood: 70,
    full: 60,
    weight: 8,
    updated: now.value,
    until: 0,
    hours: 0,
    wins: 0,
  }),
);
const note = ref(""),
  types = [
    "中国狸花猫",
    "布偶猫",
    "美洲短毛猫",
    "波斯猫",
    "英国短毛猫",
    "缅因猫",
  ];
watch(c, (v) => save("cybercat-v1", v), { deep: true });
function tick() {
  now.value = Date.now();
  const a = c.value;
  if (!a.name) return;
  if (a.until && now.value >= a.until) {
    const pay = 10 + Math.floor(Math.random() * 10 * a.hours);
    a.coins += pay;
    a.until = 0;
    note.value = "打工回来，带回 " + pay + " 枚小鱼币！";
  }
  const delta = Math.max(0, Math.floor((now.value - a.updated) / hour));
  a.full = Math.max(0, a.full - delta * 4);
  a.mood = Math.max(0, a.mood - delta);
  a.updated += delta * hour;
}
tick();
const timer = window.setInterval(tick, 1000);
onUnmounted(() => clearInterval(timer));
const wait = computed(() => Math.ceil((c.value.until - now.value) / 60000));
function feed() {
  const a = c.value;
  a.food--;
  a.full = Math.min(100, a.full + Math.round(200 / a.weight));
  a.weight = Math.round((a.weight + 0.1) * 10) / 10;
  a.mood = Math.min(100, a.mood + 5);
  note.value = "吃掉 1 斤，喵呜～";
}
function play() {
  const a = c.value;
  a.full -= 5;
  a.mood = Math.min(100, a.mood + pick([10, 15, 20]));
  note.value = pick([
    "追着毛线球跑了三圈",
    "踩着你的手开始呼噜",
    "翻身露出了肚皮",
  ]);
}
function duel() {
  const a = c.value,
    win = Math.random() * 100 < (a.full + a.mood) / 2;
  const bonus = 10 + Math.floor(Math.random() * a.weight);
  a.full -= 12;
  a.mood = Math.max(0, a.mood - 8);
  if (win) {
    a.wins++;
    a.coins += bonus;
  }
  note.value =
    "对手是" +
    pick(types) +
    (win ? "，获胜！奖励 " + bonus + " 枚小鱼币" : "，这回惜败了");
}
function work() {
  const a = c.value;
  a.hours = hours.value;
  a.until = Date.now() + hour * a.hours;
  note.value = "出门打工啦，结束后自动结算";
}
</script>
<template>
  <div v-if="!c.name" class="panel">
    <div class="large">🐾</div>
    <h3>想领养哪只小猫？</h3>
    <div class="row">
      <button
        v-for="s in types"
        @click="
          c.name = s;
          c.updated = Date.now();
        "
      >
        {{ s }}
      </button>
    </div>
  </div>
  <template v-else
    ><p>{{ c.name }} · {{ c.weight }} 斤 · PK {{ c.wins }} 胜</p>
    <div class="panel">
      <div class="large">
        {{ c.until ? "😴" : c.full < 20 ? "🙀" : c.mood > 80 ? "😻" : "🐱" }}
      </div>
      <p>饱腹 <progress :value="c.full" max="100" /> {{ c.full }}</p>
      <p>心情 <progress :value="c.mood" max="100" /> {{ c.mood }}</p>
      <p>猫粮 {{ c.food }} 斤 · 小鱼币 {{ c.coins }}</p>
      <h3 v-if="c.until">还有 {{ wait }} 分钟下班</h3>
      <p role="status">{{ note || "今天也陪我玩一会儿吧" }}</p>
    </div>
    <div class="row" v-if="!c.until">
      <button :disabled="!c.food || c.full >= 100" @click="feed">喂猫</button
      ><button :disabled="c.full < 5" @click="play">逗猫</button
      ><button :disabled="c.full < 12" @click="duel">猫猫 PK</button
      ><button
        :disabled="c.food >= 50 || c.coins < 5"
        @click="
          c.food++;
          c.coins -= 5;
          note = '购入 1 斤猫粮';
        "
      >
        买猫粮 · 5 币
      </button>
    </div>
    <div v-if="!c.until" class="row">
      <select v-model="hours" aria-label="打工时长">
        <option v-for="n in 9" :value="n">{{ n }} 小时</option></select
      ><button class="btn" @click="work">猫猫打工</button>
    </div>
    <p>每小时消耗 4 点饱腹、1 点心情。吃饱再去 PK，胜算更大。</p></template
  >
</template>
