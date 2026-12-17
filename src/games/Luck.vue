<script setup lang="ts">
import { computed, ref, onUnmounted } from "vue";
import { shuffle, pick } from "../core";
const { id, restricted } = defineProps<{ id: string; restricted: boolean }>();
const meals = [
  [
    "🍅",
    "番茄炒蛋",
    "快手",
    "鸡蛋炒至凝固后盛出，番茄切块炒软，回锅加盐翻炒至熟。",
  ],
  [
    "🥗",
    "黄瓜拌豆腐",
    "清爽",
    "黄瓜切丁，嫩豆腐焯熟晾凉，加生抽、香油和少许醋轻拌。",
  ],
  [
    "🍜",
    "葱油拌面",
    "快手",
    "面条煮熟沥水。小火把葱段煎香，加生抽和少许糖，拌入面条。",
  ],
  [
    "🥔",
    "醋溜土豆丝",
    "素食",
    "土豆切丝冲去淀粉，蒜末炒香后加入土豆丝，炒熟后沿锅边淋醋。",
  ],
  [
    "🥦",
    "蒜蓉西兰花",
    "素食",
    "西兰花切小朵焯水，炒香蒜末，放入西兰花加盐翻炒至熟。",
  ],
  [
    "🥪",
    "芝士蛋三明治",
    "快手",
    "面包片烘脆，夹入煎熟的鸡蛋、芝士片和洗净的生菜。",
  ],
  [
    "🍚",
    "香菇焖饭",
    "素食",
    "米洗净，铺上切丁的香菇和胡萝卜，加入生抽，按平日米量加水焖熟。",
  ],
  [
    "🥣",
    "冬瓜海带汤",
    "清爽",
    "冬瓜去皮切片，和泡发洗净的海带同煮至软，加盐调味。",
  ],
  [
    "🌽",
    "玉米沙拉",
    "清爽",
    "玉米粒和豌豆煮熟沥干，拌入黄瓜、少许柠檬汁和橄榄油。",
  ],
  [
    "🍝",
    "番茄意面",
    "素食",
    "意面按包装时间煮熟。洋葱和番茄炒成酱，加黑胡椒与意面拌匀。",
  ],
  ["🍳", "青椒炒蛋", "快手", "甜椒去籽切丝，先炒软再放打散的蛋液，翻炒至熟。"],
  [
    "🍲",
    "丝瓜菌菇汤",
    "清爽",
    "丝瓜去皮切块，菌菇切片，炒香后加水煮至熟透，加少许盐。",
  ],
];
const mode = ref("全部"),
  dish = ref<string[]>([]),
  themes = [
    "面条，米饭，饺子，火锅，披萨，汉堡",
    "看电影，散步，听歌，读书，运动，画画",
    "一号，二号，三号，四号，五号，六号",
  ];
const custom = ref(themes[0]),
  items = computed(() =>
    [
      ...new Set(
        custom.value
          .split(/[，,、\n；;]/)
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
  <template v-if="id === 'dish'">
    <div class="row">
      <button
        v-for="m in ['全部', '快手', '清爽', '素食']"
        :class="{ on: mode === m }"
        @click="
          mode = m;
          dish = [];
        "
      >
        {{ m }}
      </button>
    </div>
    <div class="panel">
      <div class="large">{{ dish[0] || "🥢" }}</div>
      <h3>{{ dish[1] || "把这顿饭交给运气" }}</h3>
      <p>{{ dish[3] || "先选口味，再随机抽一道家常菜。" }}</p>
    </div>
    <button
      class="btn"
      @click="
        dish = pick(
          meals.filter(
            (x) => (mode === '全部' || x[2] === mode) && x[1] !== dish[1],
          ),
        )
      "
    >
      {{ dish.length ? "再换一道" : "随机出菜" }}
    </button> </template
  ><template v-else>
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
