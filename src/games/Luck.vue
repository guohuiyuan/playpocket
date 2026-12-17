<script setup lang="ts">
import { computed, ref, onUnmounted } from "vue";
import { shuffle, pick } from "../core";
const { id, restricted } = defineProps<{ id: string; restricted: boolean }>();
const themes = [
  "面条，米饭，饺子，火锅，披萨，汉堡",
  "看电影，散步，听歌，读书，运动，画画",
  "一号，二号，三号，四号，五号，六号",
];
const custom = ref(themes[0]),
  items = computed(() =>
    [
      ...new Set(
        custom.value
          .split(/还是|[，,、\n；;]/)
          .map((x) => x.trim())
          .filter(Boolean),
      ),
    ].slice(0, id === "wheel" ? 10 : 100),
  );
const busy = ref(false),
  result = ref(""),
  rotation = ref(0),
  drawn = ref<string[]>([]);
const bg = computed(
  () =>
    "conic-gradient(" +
    items.value
      .map(
        (_, i) =>
          ["#ff9479", "#ffdf72", "#83d5bf", "#a7cbff", "#cbafff"][i % 5] +
          " " +
          (i / items.value.length) * 100 +
          "% " +
          ((i + 1) / items.value.length) * 100 +
          "%",
      )
      .join(",") +
    ")",
);
let timer: number;
function spin() {
  const i = Math.floor(Math.random() * items.value.length),
    chosen = items.value[i];
  busy.value = true;
  result.value = "";
  rotation.value +=
    1440 - (rotation.value % 360) - ((i + 0.5) * 360) / items.value.length;
  timer = window.setTimeout(() => {
    result.value = chosen;
    busy.value = false;
  }, 2100);
}
onUnmounted(() => clearTimeout(timer));
function draw() {
  const a = shuffle(items.value.filter((x) => !drawn.value.includes(x)));
  if (a.length) drawn.value.push(a[0]);
}
</script>
<template>
  <div class="row">
    <button
      v-for="(t, i) of themes"
      :disabled="busy"
      @click="
        custom = t;
        result = '';
        drawn = [];
      "
    >
      {{ ["吃什么", "做什么", "排顺序"][i] }}
    </button>
  </div>
  <textarea
    v-if="!restricted"
    v-model="custom"
    aria-label="候选列表"
    :disabled="busy"
    maxlength="1000"
    @input="
      result = '';
      drawn = [];
    "
  ></textarea>
  <p class="hint" v-if="!restricted">
    逗号或换行分隔，自动去重，最多 {{ id === "wheel" ? 10 : 100 }} 项
  </p>
  <template v-if="id === 'wheel'">
    <div class="wrapwheel">
      <div
        class="wheel"
        :style="{ background: bg, transform: 'rotate(' + rotation + 'deg)' }"
      >
        <span
          v-for="(x, i) of items"
          :style="{
            transform: 'rotate(' + ((i + 0.5) * 360) / items.length + 'deg)',
          }"
          >{{ x.slice(0, 5) }}</span
        >
      </div>
    </div>
    <h3 aria-live="polite">
      {{ busy ? "转动中…" : result || "准备好了吗？" }}
    </h3>
    <button class="btn" :disabled="busy || items.length < 2" @click="spin">
      转一下
    </button></template
  >
  <template v-else
    ><div class="panel">
      <p>抽取顺序 {{ drawn.length }} / {{ items.length }}</p>
      <h3>{{ drawn.join(" → ") || "等待抽签" }}</h3>
    </div>
    <div class="row">
      <button
        class="btn"
        :disabled="drawn.length >= items.length"
        @click="draw"
      >
        抽下一位</button
      ><button @click="drawn = []">重置</button>
    </div></template
  >
</template>
<style scoped>
.wrapwheel {
  position: relative;
  width: 244px;
  margin: 25px auto;
}
.wrapwheel:after {
  content: "▼";
  color: #203236;
  position: absolute;
  font-size: 36px;
  left: 50%;
  transform: translateX(-50%);
  top: -18px;
}
.wheel {
  border-radius: 50%;
  width: 244px;
  height: 244px;
  border: 5px solid;
  transition: transform 2s cubic-bezier(0.19, 0.6, 0.2, 1);
  position: relative;
}
.wheel span {
  position: absolute;
  top: 5px;
  left: calc(50% - 10px);
  width: 20px;
  height: 112px;
  transform-origin: bottom center;
  writing-mode: vertical-rl;
  font-weight: bold;
  padding-top: 8px;
  font-size: 14px;
}
</style>
