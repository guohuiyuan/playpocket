<script setup lang="ts">
import { ref } from "vue";
import { dateKey } from "../core";
defineProps<{ restricted: boolean }>();
const themes = [
  [
    "今日少女",
    "薄荷色|夕阳色|奶油色|樱花色|海盐蓝|葡萄紫|杏子黄|抹茶绿",
    "的图书委员|的气象观察员|的街头吉他手|的夜行画家|的咖啡师|的花艺师",
    "擅长发现被遗忘的书签|口袋里有三枚星星|走路时会吹口哨|出门总能遇上小猫|最喜欢雨后的操场",
  ],
  [
    "异世界转生",
    "云端群岛|风车镇|北境森林|镜中城|星光海湾|地下王国",
    "的魔药学徒|的见习骑士|的铁匠|的吟游诗人|的龙语翻译|的时间商人",
    "能暂停时间三秒|和一只会说话的猫组队|获得了一张会迷路的地图|可以听见风的秘密|解锁了随身传送门",
  ],
  [
    "卖萌测定",
    "糯米团子|小水獭|毛线球|布丁猫|小海豹|奶油兔",
    "型选手|的最佳搭档|的首席代言人|的头号粉丝",
    "必杀技是歪头|眨眼会让人心软|自带柔光滤镜|喜欢悄悄递出一颗糖|一笑就露出小虎牙",
  ],
  [
    "今日搭档",
    "负责领路的|爱睡懒觉的|永远带伞的|热爱夜跑的|有点害羞的",
    "猫咪侦探|兔子骑士|熊猫厨师|狐狸船长|海獭诗人|松鼠邮差",
    "会帮你找回失物|想约你去看海|正在为你准备一封信|会陪你赶最后一班车|请你吃冰淇淋",
  ],
  [
    "冒险角色",
    "雷鸣|冰川|浮光|月影|晨曦|森林|潮汐",
    "弓手|学者|占星师|守卫|驯兽师|游侠",
    "技能是召唤极光|拥有一把能打开梦境的钥匙|装备会发光的羽毛笔|能和动物对话|可以穿越镜面",
  ],
];
const name = ref("小春"),
  theme = ref(0),
  result = ref(""),
  rank = ref(0);
function read() {
  let n = 2166136261;
  for (const c of [dateKey(), theme.value, name.value.trim() || "旅人"].join(
    "/",
  ))
    n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  const next = () => {
    n ^= n << 13;
    n ^= n >>> 17;
    n ^= n << 5;
    return n >>> 0;
  };
  const [a, b, c] = themes[theme.value].slice(1).map((s) => {
    const list = s.split("|");
    return list[next() % list.length];
  });
  result.value = a + b + "，" + c + "。";
  if (theme.value === 2)
    result.value += [
      " (｡･ω･｡)",
      " (≧▽≦)",
      " ( ´ ▽ ` )ﾉ",
      " (๑•̀ㅂ•́)و✧",
      " ฅ^ω^ฅ",
    ][next() % 5];
  rank.value = next() % 101;
}
</script>
<template>
  <p>每天用同一个名字会得到同一份结果。离线题库，仅供娱乐。</p>
  <div class="row">
    <button
      v-for="(t, i) in themes"
      :class="{ on: i === theme }"
      @click="
        theme = i;
        result = '';
      "
    >
      {{ t[0] }}
    </button>
  </div>
  <div class="row">
    <select
      v-if="restricted"
      aria-label="测定名字"
      v-model="name"
      @change="result = ''"
    >
      <option
        v-for="n in [
          '小春',
          '小夏',
          '小秋',
          '小冬',
          '小星',
          '阿橘',
          '团子',
          '小满',
          '海盐',
          '薄荷',
          '晚风',
          '棉花糖',
        ]"
      >
        {{ n }}
      </option>
    </select>
    <input
      v-else
      maxlength="24"
      aria-label="测定名字"
      v-model="name"
      @input="result = ''"
      @keyup.enter="read"
    />
    <button class="btn" @click="read">开始测定</button>
  </div>
  <div class="panel" v-if="result" aria-live="polite">
    <small>{{ name.trim() || "旅人" }} · {{ themes[theme][0] }}</small>
    <h3>{{ result }}</h3>
    <p>今日幸运值 {{ rank }} / 100</p>
  </div>
</template>
