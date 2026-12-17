<script setup lang="ts">
import { ref, onUnmounted } from "vue";
import { tone } from "../audio";
const notes = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si", "Do⁺"],
  keys = [60, 62, 64, 65, 67, 69, 71, 72];
const recorded = ref<number[]>([]),
  bpm = ref(120),
  error = ref("");
let sources: OscillatorNode[] = [];
function stop() {
  sources.forEach((s) => s.stop());
  sources = [];
}
function play(n?: number) {
  stop();
  if (n !== undefined && recorded.value.length < 64) recorded.value.push(n);
  try {
    sources = (n === undefined ? recorded.value : [n]).map((k, i) =>
      tone(keys[k], 0.43, (i * 60) / bpm.value),
    );
  } catch {
    error.value = "浏览器无法播放音频";
  }
}
onUnmounted(stop);
</script>
<template>
  <p>点按琴键，每次记录一拍 · {{ recorded.length }} / 64</p>
  <div class="panel">
    {{ recorded.map((n) => notes[n]).join("　") || "乐谱会出现在这里" }}
  </div>
  <div class="keys">
    <button v-for="(key, i) of notes" class="tile" @click="play(i)">
      {{ key }}
    </button>
  </div>
  <div class="row">
    <input
      type="range"
      min="60"
      max="200"
      v-model.number="bpm"
      aria-label="节拍速度"
    />{{ bpm }} BPM
  </div>
  <div class="row">
    <button class="btn" :disabled="!recorded.length" @click="play()">
      播放</button
    ><button @click="stop">停止</button
    ><button
      @click="
        stop();
        recorded.pop();
      "
    >
      撤销</button
    ><button
      @click="
        stop();
        recorded = [];
      "
    >
      清空
    </button>
  </div>
  <p>{{ error }}</p>
</template>
<style scoped>
.keys {
  display: flex;
  max-width: 430px;
  margin: auto;
}
.keys button {
  flex: 1;
  background: white;
  border: 1px solid #253338;
  align-items: end;
  height: 145px;
  border-radius: 0 0 8px 8px;
  padding-bottom: 10px;
  font-size: 13px;
  position: relative;
}
.keys button:active {
  background: #fbd664;
}
.keys button:not(:nth-child(3)):not(:nth-child(7)):not(:last-child):after {
  content: "";
  position: absolute;
  right: -23%;
  width: 46%;
  height: 55%;
  background: #203236;
  top: 0;
  z-index: 2;
  pointer-events: none;
}
</style>
