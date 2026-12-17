<script setup lang="ts">
import { computed, ref, onUnmounted } from "vue";
import { shuffle } from "../core";
const { id, restricted } = defineProps<{ id: string; restricted: boolean }>();
const wheelThemes = [
  "面条，米饭，饺子，火锅，披萨，汉堡",
  "看电影，散步，听歌，读书，运动，画画",
  "一号，二号，三号，四号，五号，六号",
];
const presets: Record<string, string> = {
  吃什么:
    "面条，米饭，饺子，火锅，披萨，汉堡，麻辣烫，馄饨，炒饭，寿司，烤肉，煲仔饭，酸辣粉，三明治，咖喱饭，凉皮，鸡丝粥，烤鱼，牛肉粉，生煎包",
  做什么:
    "看电影，散步，听歌，读书，运动，画画，拼图，做饭，摄影，写日记，练字，学首歌，整理相册，折纸，浇花，学个魔术",
  排顺序: Array.from({ length: 20 }, (_, i) => i + 1 + " 号").join("，"),
  喝什么:
    "茉莉花茶，乌龙茶，抹茶拿铁，气泡水，柠檬水，牛奶，豆浆，椰子水，苹果汁，热可可，酸奶，冰美式，奶茶，橙汁，燕麦奶，红茶",
  去哪里:
    "公园，河边，书店，咖啡馆，菜市场，植物园，图书馆，老街，博物馆，美术馆，动物园，天文馆，电影院，家附近的小巷",
  看什么:
    "喜剧，纪录片，推理，爱情，冒险，奇幻，公路片，动画，科幻，音乐剧，武侠，历史，家庭剧，体育",
  听什么:
    "民谣，爵士，电子，摇滚，古典，蓝调，流行，钢琴曲，电影原声，轻音乐，说唱，国风，放克，乡村",
  小挑战:
    "画一只猫，拍一张天空，背一句诗，写下三个愿望，整理一个抽屉，折一只纸船，画一张地图，写一行小诗，哼一段旋律，记录今天的颜色，画一张自画像，给未来写封信",
  画什么:
    "海上灯塔，夜行列车，云中城堡，雨天街角，屋顶花园，太空旅人，玻璃小屋，山谷日出，深海邮局，森林精灵，猫咪店长，落日飞船，鲸鱼与月亮，盛夏的风铃",
  今日颜色:
    "樱花粉，薄荷绿，珊瑚橙，雾霾蓝，奶油黄，葡萄紫，雪白，松石绿，暖灰，酒红，藏青，焦糖色",
  十二生肖: "鼠，牛，虎，兔，龙，蛇，马，羊，猴，鸡，狗，猪",
  "数字 1–100": Array.from({ length: 100 }, (_, i) => String(i + 1)).join("，"),
};
const themes =
  id === "wheel"
    ? Object.fromEntries(
        ["吃什么", "做什么", "排顺序"].map((name, i) => [name, wheelThemes[i]]),
      )
    : presets;
const custom = ref(themes["吃什么"]),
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
function draw(all = false) {
  const a = shuffle(items.value.filter((x) => !drawn.value.includes(x)));
  if (a.length) drawn.value.push(...(all ? a : [a[0]]));
}
</script>
<template>
  <div class="row">
    <button
      v-for="(t, label) in themes"
      :class="{ on: custom === t }"
      :aria-pressed="custom === t"
      :disabled="busy"
      @click="
        custom = t;
        result = '';
        drawn = [];
      "
    >
      {{ label }}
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
