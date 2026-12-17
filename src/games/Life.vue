<script setup lang="ts">
import { computed, onUnmounted, ref } from "vue";
import { load, save } from "../core";
import { audio } from "../audio";
const { id } = defineProps<{ id: string }>();
const now = ref(Date.now()),
  end = ref(load("end", "18:00")),
  since = ref(load("since", 0)),
  latest = ref(load<{ start: number; end: number }[]>("nights", [])),
  status = ref("");
const interval = window.setInterval(() => (now.value = Date.now()), 1000);
const format = (ms: number) =>
  [
    Math.floor(ms / 3600000),
    Math.floor(ms / 60000) % 60,
    Math.floor(ms / 1000) % 60,
  ]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
const diff = computed(() => {
  const [h, m] = end.value.split(":").map(Number);
  return new Date(now.value).setHours(h, m, 0, 0) - now.value;
});
function mark() {
  const at = Date.now();
  now.value = at;
  if (since.value) {
    latest.value = [{ start: since.value, end: at }, ...latest.value].slice(
      0,
      7,
    );
    since.value = 0;
  } else since.value = at;
  if (!save("since", since.value) || !save("nights", latest.value))
    status.value = "存档不可用，本次记录仅在当前页面有效";
}
const power = ref(false),
  temp = ref(25),
  speed = ref(1);
let source: AudioBufferSourceNode | undefined, gain: GainNode | undefined;
function off() {
  source?.stop();
  source = undefined;
  power.value = false;
}
function toggle() {
  if (power.value) {
    off();
    return;
  }
  try {
    const a = audio(),
      buf = a.createBuffer(1, a.sampleRate * 3, a.sampleRate),
      data = buf.getChannelData(0);
    let v = 0;
    for (let i = 0; i < data.length; i++) {
      v = 0.92 * v + 0.08 * (Math.random() * 2 - 1);
      data[i] = v;
    }
    source = a.createBufferSource();
    source.buffer = buf;
    source.loop = true;
    gain = a.createGain();
    gain.gain.value = speed.value * 0.14;
    source.connect(gain).connect(a.destination);
    source.start();
    power.value = true;
  } catch {
    status.value = "音频不可用";
  }
}
function wind() {
  speed.value = (speed.value % 3) + 1;
  if (gain) gain.gain.value = 0.14 * speed.value;
}
onUnmounted(() => {
  clearInterval(interval);
  off();
});
</script>
<template>
  <template v-if="id === 'time'"
    ><div class="row">
      下班时间
      <input
        type="time"
        v-model="end"
        @change="end && save('end', end)"
        aria-label="下班时间"
      />
    </div>
    <div class="panel">
      <p>
        {{ end ? (diff > 0 ? "距离下班" : "今天已经下班啦！") : "请选择时间" }}
      </p>
      <div class="large">{{ diff > 0 ? format(diff) : "00:00:00" }}</div>
      <p>今天是星期{{ "日一二三四五六"[new Date(now).getDay()] }}</p>
    </div></template
  >
  <template v-else-if="id === 'sleep'"
    ><div class="panel">
      <p>{{ since ? "本次已休息" : "现在是" }}</p>
      <div class="large">
        {{ since ? format(now - since) : new Date(now).toLocaleTimeString() }}
      </div>
    </div>
    <button class="btn" @click="mark">
      {{ since ? "早安 · 结束记录" : "晚安 · 开始记录" }}
    </button>
    <h3>最近七次</h3>
    <p v-if="!latest.length">还没有记录</p>
    <p v-for="r in latest">
      {{ new Date(r.start).toLocaleString() }}　{{ format(r.end - r.start) }}
    </p></template
  >
  <template v-else
    ><div class="panel unit">
      <p>PLAYPOCKET AIR</p>
      <div class="large">{{ power ? temp + "°C" : "OFF" }}</div>
      <div class="vents"></div>
    </div>
    <div class="row">
      <button :disabled="temp <= 16" @click="temp--">−</button
      ><button class="btn" @click="toggle">{{ power ? "关机" : "开机" }}</button
      ><button :disabled="temp >= 30" @click="temp++">＋</button
      ><button @click="wind">风速 {{ speed }}</button>
    </div>
    <p>开机播放轻柔风声 · 设定温度 {{ temp }}°C</p></template
  >
  <p>{{ status }}</p>
</template>
<style scoped>
.unit {
  background: linear-gradient(white, #f2f6f8);
  max-width: 420px;
  border: 1px solid #c4d3dc;
  box-shadow: 0 12px 0 #b9c6ca;
  margin: 42px auto;
}
.vents {
  background: repeating-linear-gradient(#6b838e 0 2px, #b2c6ce 2px 5px);
  height: 19px;
  border-radius: 4px;
  margin-top: 20px;
}
</style>
