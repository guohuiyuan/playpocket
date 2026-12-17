<script setup lang="ts">
import { ref, computed } from "vue";
import { pick, load, save } from "../core";
import { coinScore, diceScore, rscScore } from "../rules";
defineProps<{ id: string }>();
const players = ref(3),
  guesses = ref<number[]>([]),
  flips = ref<number[]>([]);
const heads = computed(() => flips.value.reduce((n, a) => n + a, 0));
function guess(n: number) {
  guesses.value.push(n);
  if (guesses.value.length === players.value)
    flips.value = guesses.value.map(() => pick([0, 1]));
}
const hands = ["石头", "布", "剪刀"],
  icons = ["✊", "✋", "✌️"];
const me = ref(-1),
  bot = ref(-1),
  streak = ref(0),
  best = ref(load("rsc-best", 0)),
  message = ref("");
function play(i: number) {
  me.value = i;
  bot.value = pick([0, 1, 2]);
  const score = rscScore(i, bot.value);
  message.value = ["机器人赢了", "平手，再来！", "你赢了！"][1 + score];
  if (score !== 0) streak.value = score > 0 ? streak.value + 1 : 0;
  if (streak.value > best.value) save("rsc-best", (best.value = streak.value));
}
const rolls = ref<number[]>([]),
  points = ref(0),
  history = ref<string[]>([]);
function roll() {
  rolls.value.push(1 + Math.floor(Math.random() * 6));
  if (rolls.value.length === 2) {
    const [a, b] = rolls.value,
      n = diceScore(a, b);
    points.value += n;
    history.value.unshift(
      a +
        " 对 " +
        b +
        " · " +
        (n
          ? (n > 0 ? "蓝方" : "红方") + "赢得 " + Math.abs(n) + " 分"
          : "平手，重新投掷"),
    );
  }
}
const slot = ref(Math.floor(Math.random() * 6)),
  turn = ref(0);
</script>
<template>
  <template v-if="id === 'coins'">
    <p>
      每人投一枚硬币。猜中得正面数 × 10 分，相差一两枚得一半，其余扣 10 分。
    </p>
    <label
      >人数
      <select v-model="players" :disabled="!!guesses.length">
        <option v-for="n in 7" :value="n + 1">{{ n + 1 }}</option>
      </select></label
    >
    <div class="panel" v-if="!flips.length">
      <p>轮到玩家 {{ guesses.length + 1 }}</p>
      <h3>{{ players }} 枚硬币会有几枚正面？</h3>
      <div class="row">
        <button v-for="n in players + 1" @click="guess(n - 1)">
          {{ n - 1 }} 枚
        </button>
      </div>
    </div>
    <div class="panel" v-else>
      <div class="row">
        <b v-for="n in flips" :class="{ gold: n }">{{ n ? "正" : "反" }}</b>
      </div>
      <h3>共 {{ heads }} 枚正面</h3>
      <p v-for="(n, i) in guesses">
        玩家 {{ i + 1 }} · 猜 {{ n }} 枚 · {{ coinScore(n, heads) }} 分
      </p>
    </div>
    <button
      v-if="guesses.length"
      @click="
        guesses = [];
        flips = [];
      "
    >
      重新开始
    </button></template
  >
  <template v-else-if="id === 'rsc'">
    <p>连胜 {{ streak }} 次 · 最佳 {{ best }} 次</p>
    <div class="panel">
      <div class="large">
        {{ icons[me] || "？" }} vs {{ icons[bot] || "？" }}
      </div>
      <h3 aria-live="polite">{{ message || "一起出拳吧" }}</h3>
    </div>
    <div class="row">
      <button v-for="(x, i) in hands" @click="play(i)">{{ x }}</button>
    </div></template
  >
  <template v-else-if="id === 'dicejar'">
    <p>两人轮流掷骰，点数高的一方获得点数 × 2 分。六点赢 20 分，平手重掷。</p>
    <div class="panel">
      <p>蓝方 {{ 100 + points }} 分　·　红方 {{ 100 - points }} 分</p>
      <div class="large dice">
        <span v-for="n in 2">{{ "⚀⚁⚂⚃⚄⚅"[rolls[n - 1] - 1] || "·" }}</span>
      </div>
      <h3>
        {{
          rolls.length === 2
            ? history[0]
            : rolls.length
              ? "轮到红方"
              : "蓝方先手"
        }}
      </h3>
      <button
        class="btn"
        v-if="Math.abs(points) >= 100"
        @click="
          points = 0;
          history = [];
          rolls = [];
        "
      >
        重开比赛
      </button>
      <button class="btn" v-else-if="rolls.length === 2" @click="rolls = []">
        下一轮
      </button>
      <button class="btn" v-else @click="roll">
        {{ rolls.length ? "红方掷骰" : "蓝方掷骰" }}
      </button>
    </div>
    <p v-for="line in history.slice(0, 5)">{{ line }}</p></template
  >
  <template v-else>
    <p>两人轮流戳破气球。六个里面藏了一份彩纸惊喜！</p>
    <div class="panel">
      <div class="row">
        <span v-for="n in 6" class="balloon">{{
          n > turn ? "🎈" : n === slot + 1 ? "🎉" : "○"
        }}</span>
      </div>
      <h3>
        {{
          turn > slot
            ? "玩家 " + ((slot % 2) + 1) + " 抽中彩蛋！"
            : "轮到玩家 " + ((turn % 2) + 1)
        }}
      </h3>
      <button v-if="turn <= slot" class="btn" @click="turn++">戳一下</button
      ><button
        v-else
        class="btn"
        @click="
          turn = 0;
          slot = Math.floor(Math.random() * 6);
        "
      >
        再来一轮
      </button>
    </div>
  </template>
</template>
<style scoped>
.row b {
  padding: 10px;
  border-radius: 50%;
  background: silver;
  color: #203236;
}
.row .gold {
  background: #ffce52;
}
.balloon {
  font-size: 25px;
}
.dice {
  font-size: 88px;
  color: #3984ca;
  line-height: 1.3;
}
.dice span + span {
  color: #e46066;
  margin-left: 24px;
}
</style>
