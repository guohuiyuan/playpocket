<script setup lang="ts">
import { ref, watch } from "vue";
import { pick, shuffle, load, save, dateKey } from "../core";
const { id } = defineProps<{ id: string }>();
const roles = ["橘猫", "小熊", "水獭", "白鸽", "狐狸", "小象", "海獭", "兔子"];
const a = ref("橘猫"),
  b = ref("水獭"),
  text = ref(""),
  stage = ref(0),
  route = ref(0);
function life() {
  text.value =
    "你是" +
    pick(["云朵港", "风车镇", "蓝莓岛", "月亮谷"]) +
    "的" +
    pick(["邮差", "修钟师", "小厨师", "画家"]) +
    pick(roles) +
    "。今早，一封来自明天的信飘进了你的窗户。";
  stage.value = 1;
}
function act(side: number) {
  if (stage.value === 1) {
    route.value = side;
    text.value += side
      ? "你把信投回邮筒，邮筒却长出翅膀，带你飞到一座浮岛。"
      : "你拆开信，里面是一张会发光的地图。顺着它，你找到一座水下图书馆。";
  } else
    text.value += [
      [
        "你读了自己的未来，决定从最后一页开始冒险。结局 · 逆行旅人",
        "你写下今天的故事，书架变成了通向家的阶梯。结局 · 记忆收藏家",
      ],
      [
        "你种下一颗云种子，从此岛上每周五都下柠檬雨。结局 · 天气园丁",
        "你坐船飞过晚霞，把一封信送给昨天的自己。结局 · 时间邮差",
      ],
    ][route.value][side];
  stage.value++;
}
watch([a, b], () => (text.value = ""));
function story() {
  const x = a.value,
    y = b.value;
  text.value = pick([
    x +
      "在" +
      pick(["最后一班地铁上", "夜市的尽头", "下雨的码头"]) +
      "捡到一把伞。伞柄上刻着「只在晴天打开」。" +
      y +
      "拉开它，伞里落下了一场流星雨。",
    y +
      "每天给" +
      x +
      "寄一张白纸。直到下雪那天，" +
      x +
      "把信举到壁炉前，一整年的晚霞慢慢显影。",
    x +
      "和" +
      y +
      "开了一家只在梦里营业的面包店。今天唯一的客人是月亮，它打包了两枚星星味的可颂。",
    x + "比约定早到了十年。十年后" + y + "推开门，桌上的茶刚好凉到可以入口。",
  ]);
}
const cards = [
  "旅人 起步",
  "魔术师 创造",
  "女祭司 倾听",
  "皇后 滋养",
  "皇帝 秩序",
  "教皇 学习",
  "恋人 选择",
  "战车 勇气",
  "力量 坚持",
  "隐者 独处",
  "命运之轮 转折",
  "正义 平衡",
  "倒吊人 换个角度",
  "死神 告别",
  "节制 适度",
  "恶魔 束缚",
  "高塔 改变",
  "星星 希望",
  "月亮 想象",
  "太阳 活力",
  "审判 回望",
  "世界 完成",
];
const spread = ref<string[]>([]),
  lines = [
    "给日落留十分钟，今天就不算白过。",
    "把最小的一件事做完，再奖励自己一首歌。",
    "今天适合慢一点，路边的树刚好换了颜色。",
    "给好久不见的人发一句问候。",
    "听一张新专辑，走一条没走过的小路。",
    "带上水杯，去公园找一块有树荫的长椅。",
    "为自己做一顿喜欢的饭。",
    "把那个好点子写在纸上，明天再来看。",
  ];
function daily() {
  const d = dateKey(),
    old = load("daily", { date: "", line: "" });
  text.value = old.date === d ? old.line : pick(lines);
  save("daily", { date: d, line: text.value });
}
</script>
<template>
  <template v-if="id === 'life'"
    ><div class="panel">
      <div class="large">🛶</div>
      <p>{{ text || "随机获得一个身份，走向四种不同的结局。" }}</p>
    </div>
    <button v-if="stage === 0 || stage === 3" class="btn" @click="life">
      {{ stage ? "重新出发" : "抽取身份" }}
    </button>
    <div v-else class="row">
      <button
        v-for="(x, i) of stage === 1
          ? ['拆开信', '寄回去']
          : route
            ? ['种一朵云', '乘船远行']
            : ['翻开未来', '写一本书']"
        @click="act(i)"
      >
        {{ x }}
      </button>
    </div></template
  >
  <template v-else-if="id === 'story'"
    ><div class="row">
      <select v-model="a" aria-label="第一位角色">
        <option v-for="r in roles">{{ r }}</option></select
      >和<select v-model="b" aria-label="第二位角色">
        <option v-for="r in roles">{{ r }}</option>
      </select>
    </div>
    <div class="panel">
      <h3>{{ a === b ? "换一位不同的搭档吧" : text || "他们会遇到什么？" }}</h3>
    </div>
    <button class="btn" :disabled="a === b" @click="story">
      生成故事
    </button></template
  >
  <template v-else-if="id === 'tarot'"
    ><p>抽取三个故事关键词，试着把它们串成一段冒险。</p>
    <div class="spread">
      <div v-for="(part, i) in ['开端', '转折', '结局']">
        <p>{{ part }}</p>
        <strong>{{ spread[i]?.split(" ")[0] || "✦" }}</strong>
        <p>{{ spread[i]?.split(" ")[1] }}</p>
      </div>
    </div>
    <button class="btn" @click="spread = shuffle(cards).slice(0, 3)">
      抽三张牌
    </button></template
  >
  <template v-else
    ><div class="panel">
      <p>{{ dateKey() }}</p>
      <div class="large">🌤️</div>
      <h3>{{ text || "今天，给自己一点时间" }}</h3>
    </div>
    <button v-if="!text" class="btn" @click="daily">
      打开今日心情卡
    </button></template
  >
</template>
<style scoped>
.spread {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin: 30px 0;
}
.spread div {
  width: 30%;
  max-width: 130px;
  min-height: 155px;
  border-radius: 12px;
  background: #493975;
  color: #ffdc92;
  box-shadow:
    inset 0 0 0 4px #514887,
    inset 0 0 0 5px #e5c58d;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.spread div p {
  color: white;
  font-size: 13px;
}
</style>
