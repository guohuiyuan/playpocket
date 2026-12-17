<script setup lang="ts">
import { ref, computed, onUnmounted } from "vue";
import { load, save, shuffle } from "../core";
import { memoryStars } from "../play";
const fruit = [
  "🍇",
  "🥝",
  "🍒",
  "🍊",
  "🍓",
  "🍋",
  "🥥",
  "🍍",
  "🍎",
  "🍑",
  "🍉",
  "🍌",
];
const pairs = ref(8),
  tiles = ref<string[]>([]),
  opened = ref<number[]>([]),
  found = ref<number[]>([]),
  moves = ref(0),
  record = ref(false),
  elapsed = ref(0),
  combo = ref(0);
const best = ref(load<Record<string, number>>("memory-records", {}));
const done = computed(() => found.value.length === pairs.value * 2);
let timer: number,
  clock: number,
  started = 0;
function stop() {
  clearTimeout(timer);
  clearInterval(clock);
}
function restart(n: number) {
  stop();
  pairs.value = n;
  tiles.value = shuffle(
    shuffle(fruit)
      .slice(0, n)
      .flatMap((x) => [x, x]),
  );
  opened.value = [];
  found.value = [];
  moves.value = elapsed.value = started = combo.value = 0;
  record.value = false;
}
function flip(i: number) {
  if (
    done.value ||
    opened.value.length >= 2 ||
    opened.value.includes(i) ||
    found.value.includes(i)
  )
    return;
  if (!started) {
    started = Date.now();
    clock = window.setInterval(
      () => (elapsed.value = Math.floor((Date.now() - started) / 1000)),
      250,
    );
  }
  opened.value.push(i);
  if (opened.value.length < 2) return;
  moves.value++;
  if (tiles.value[i] !== tiles.value[opened.value[0]]) {
    combo.value = 0;
    timer = window.setTimeout(() => (opened.value = []), 720);
    return;
  }
  found.value.push(...opened.value);
  opened.value = [];
  combo.value++;
  if (done.value) {
    stop();
    elapsed.value = Math.floor((Date.now() - started) / 1000);
    if (!best.value[pairs.value] || moves.value < best.value[pairs.value]) {
      best.value[pairs.value] = moves.value;
      record.value = true;
      save("memory-records", best.value);
    }
  }
}
restart(8);
onUnmounted(stop);
</script>
<template>
  <div class="row">
    <button
      v-for="n in [4, 8, 12]"
      :class="{ on: pairs === n }"
      @click="restart(n)"
    >
      {{ n }} 对
    </button>
  </div>
  <p>
    {{ found.length / 2 }} / {{ pairs }} 对 · {{ moves }} 步 · {{ elapsed }} 秒
    <strong v-if="combo >= 2"> · {{ combo }} 连对</strong>
  </p>
  <div class="mem" :class="{ big: pairs === 12 }">
    <button
      v-for="(x, i) in tiles"
      :key="i"
      class="tile"
      :class="{ matched: found.includes(i), up: opened.includes(i) }"
      :aria-label="'第' + (i + 1) + '张牌'"
      @click="flip(i)"
    >
      <span>{{ opened.includes(i) || found.includes(i) ? x : "✿" }}</span>
    </button>
  </div>
  <p v-if="done" role="status">
    {{ "⭐".repeat(memoryStars(moves, pairs)) }}
    {{ record ? "刷新个人纪录！" : "全部配对成功！" }}
  </p>
  <p class="hint">
    本档最佳 · {{ best[pairs] ? best[pairs] + " 步" : "尚未通关" }}
  </p>
  <button class="btn" @click="restart(pairs)">重新开始</button>
</template>
<style scoped>
.mem {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  width: min(100%, 352px);
  margin: auto;
}
.mem.big {
  grid-template-columns: repeat(6, 1fr);
  width: min(100%, 506px);
}
.tile {
  border-radius: 13px;
  aspect-ratio: 1;
  background: linear-gradient(145deg, #978ddd, #7157b3);
  color: #f0e8ff;
  box-shadow:
    inset 0 0 0 3px #826bc4,
    inset 0 0 0 5px #c7b7fc;
  transition: transform 0.22s;
  min-width: 0;
  font-size: clamp(24px, 7vw, 36px);
}
.tile.up,
.tile.matched {
  transform: rotateY(180deg);
  background: #fff2d6;
  box-shadow: inset 0 0 0 2px #f6c87b;
}
.tile.matched {
  background: #d3f6ec;
  box-shadow: inset 0 0 0 2px #9addcb;
}
.tile.matched span,
.tile.up span {
  transform: rotateY(180deg);
}
@media (max-width: 530px) {
  .mem.big {
    grid-template-columns: repeat(4, 1fr);
    max-width: 300px;
  }
  .mem.big .tile {
    aspect-ratio: 1.2;
  }
}
</style>
