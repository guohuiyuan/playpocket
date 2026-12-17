<script setup lang="ts">
import { computed, ref, onUnmounted } from "vue";
import { shuffle } from "../core";
const { id, restricted } = defineProps<{ id: string; restricted: boolean }>();
const wheel = id === "wheel";
import { presets, wheelExtras } from "../shared";
const themes: Record<string, string> = wheel
  ? { ...presets, ...wheelExtras }
  : presets;
const expanded = ref(false),
  active = ref("吃什么");
const labels = computed(() =>
  !wheel || expanded.value
    ? Object.keys(themes)
    : [
        ...new Set(
          [
            "吃什么",
            "做什么",
            "排顺序",
            "喝什么",
            "去哪里",
            "看什么",
            active.value,
          ].filter(Boolean),
        ),
      ],
);
const custom = ref(
    wheel
      ? shuffle(themes["吃什么"].split("，")).slice(0, 8).join("，")
      : themes["吃什么"],
  ),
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
function resetResults() {
  result.value = "";
  drawn.value = [];
}
function selectGroup(label: string) {
  if (busy.value) return;
  const source = themes[label].split("，");
  if (wheel) {
    const previous = new Set(active.value === label ? items.value : []);
    const choices = [
      ...shuffle(source.filter((x) => !previous.has(x))),
      ...shuffle(source.filter((x) => previous.has(x))),
    ];
    custom.value = choices.slice(0, 8).join("，");
  } else custom.value = themes[label];
  active.value = label;
  resetResults();
}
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
function draw(all = false) {
  const a = shuffle(items.value.filter((x) => !drawn.value.includes(x)));
  if (a.length) drawn.value.push(...(all ? a : [a[0]]));
}
</script>
<template>
  <div class="row">
    <button
      v-for="label in labels"
      :key="label"
      :class="{ on: active === label }"
      :aria-pressed="active === label"
      :disabled="busy"
      @click="selectGroup(label)"
    >
      {{ label }}
    </button>
    <button
      v-if="wheel"
      :disabled="busy"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      {{ expanded ? "收起分组" : "更多分组" }}
    </button>
  </div>
  <div class="row batch" v-if="wheel && active">
    <span
      >{{ active }} · {{ items.length }} /
      {{ themes[active].split("，").length }} 项</span
    >
    <button :disabled="busy" @click="selectGroup(active)">换一批</button>
  </div>
  <textarea
    v-if="!restricted"
    v-model="custom"
    aria-label="候选列表"
    :disabled="busy"
    maxlength="1000"
    @input="
      active = '';
      resetResults();
    "
  ></textarea>
  <p class="hint" v-if="!restricted">
    逗号或换行分隔，自动去重，最多 {{ id === "wheel" ? 10 : 100 }} 项
  </p>
  <template v-if="id === 'wheel'">
    <p v-if="restricted" class="hint">{{ items.join(" · ") }}</p>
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
          >{{ x.length > 4 ? x.slice(0, 3) + "…" : x }}</span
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
      <h3 aria-live="polite">
        {{ drawn.at(-1) || (items.length ? "等待抽签" : "请添加候选项") }}
      </h3>
      <p v-if="drawn.length > 1">{{ drawn.join(" → ") }}</p>
    </div>
    <div class="row">
      <button
        class="btn"
        :disabled="drawn.length >= items.length"
        @click="draw()"
      >
        抽下一项
      </button>
      <button :disabled="drawn.length >= items.length" @click="draw(true)">
        全部抽出
      </button>
      <button @click="drawn = []">重置</button>
    </div></template
  >
</template>
<style scoped>
.game .batch {
  color: var(--muted);
  font-size: 14px;
  margin: 8px auto;
}
.game .batch button:not(.btn):not(.tile) {
  color: var(--accent);
  padding: 6px 12px;
}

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
  color: #322739;
  text-align: start;
  line-height: 20px;
  position: absolute;
  top: 5px;
  left: calc(50% - 10px);
  width: 20px;
  height: 112px;
  transform-origin: bottom center;
  writing-mode: vertical-rl;
  font-weight: bold;
  padding-top: 8px;
  font-size: 13px;
}
</style>
