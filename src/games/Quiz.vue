<script setup lang="ts">
import { computed, ref, onUnmounted } from "vue";
import { pick, shuffle, grade } from "../core";
import { english, jp, idioms } from "../data";
import { tone } from "../audio";
const { id, restricted } = defineProps<{ id: string; restricted: boolean }>();
const length = ref(5),
  word = id === "word",
  idiom = id === "idiom",
  guess = word || idiom;
const index = ref(0),
  score = ref(0),
  choice = ref(""),
  answer = ref(""),
  options = ref<string[]>([]),
  rows = ref<string[]>([]),
  entry = ref(""),
  msg = ref(""),
  played = ref(false),
  used = ref<string[]>([]);
const pool = computed(() =>
  word
    ? english.filter((x) => x[0].length === length.value)
    : id === "jp"
      ? jp
      : idioms,
);
const item = computed(() => pool.value.find((x) => x[0] === answer.value)!);
const done = computed(() =>
  guess
    ? rows.value.includes(answer.value) ||
      rows.value.length >= (word ? length.value + 1 : 7)
    : index.value >= 5,
);
let base = 60,
  next = 60,
  sounds: OscillatorNode[] = [];
function stop() {
  for (const s of sounds) s.stop();
  sounds = [];
}
onUnmounted(stop);
function play() {
  stop();
  try {
    sounds = [tone(base), tone(next, 0.52, 0.72)];
    played.value = true;
  } catch {
    msg.value = "浏览器暂时无法播放音频，请检查声音权限";
  }
}
function question() {
  choice.value = "";
  played.value = false;
  msg.value = "";
  if (id === "pitch") {
    base = pick([53, 55, 60, 62, 65, 67]);
    next = base + pick([-7, -5, -4, -2, 2, 4, 5, 7]);
    answer.value = next > base ? "更高" : "更低";
    options.value = ["更高", "更低"];
    return;
  }
  const list = pool.value
    .map((x) => x[0])
    .filter((x) => !used.value.includes(x));
  answer.value = pick(list);
  used.value.push(answer.value);
  options.value = shuffle([
    answer.value,
    ...shuffle(list.filter((x) => x !== answer.value)).slice(0, guess ? 8 : 3),
  ]);
}
function start() {
  rows.value = [];
  score.value = 0;
  index.value = 0;
  entry.value = "";
  used.value = [];
  question();
}
function submit(s: string) {
  const w = s.trim().toLowerCase();
  if (!w || done.value) return;
  if (guess) {
    if (
      word
        ? !new RegExp("^[a-z]{" + length.value + "}$").test(w)
        : !/^[一-龥]{4}$/.test(w)
    ) {
      msg.value = word ? "请填写对应长度的英文字母" : "请输入四个汉字";
      return;
    }
    if (rows.value.includes(w)) {
      msg.value = "已经猜过啦";
      return;
    }
    entry.value = "";
    msg.value = "";
    rows.value.push(w);
  } else if (!choice.value) {
    choice.value = w;
    if (w === answer.value) score.value++;
  }
}
function advance() {
  index.value++;
  if (index.value < 5) question();
}
start();
</script>
<template>
  <template v-if="guess">
    <div class="row" v-if="word">
      <button
        v-for="n of [5, 6, 7]"
        :class="{ on: length === n }"
        @click="
          length = n;
          start();
        "
      >
        {{ n }} 字母
      </button>
    </div>
    <p>
      剩余 {{ (word ? length + 1 : 7) - rows.length }} 次 ·
      绿色位置正确，黄色位置不对
    </p>
    <div class="panel">
      <p v-if="idiom">首字读音 {{ item[1].split(" ")[0] }} · {{ item[3] }}</p>
      <p v-else>中文提示 · {{ item[1] }}</p>
      <div class="line" v-for="r of rows">
        <b v-for="(mark, i) of grade(answer, r)" :class="mark">{{ r[i] }}</b>
      </div>
      <div class="line" v-if="!done">
        <b v-for="n in answer.length">{{ entry[n - 1] || "·" }}</b>
      </div>
    </div>
    <template v-if="!done">
      <form class="row" v-if="!restricted" @submit.prevent="submit(entry)">
        <input
          v-model="entry"
          :maxlength="answer.length"
          :placeholder="word ? '输入英文单词' : '输入四字成语'"
          aria-label="猜词"
        /><button class="btn">提交</button>
      </form>
      <p class="hint">
        点选候选答案{{ restricted ? "" : "，或直接输入，不限制词表" }}
      </p>
      <div class="row">
        <button
          v-for="w in options"
          :disabled="rows.includes(w)"
          @click="submit(w)"
        >
          {{ w }}
        </button>
      </div>
    </template>
    <template v-else
      ><h3>
        {{ rows.includes(answer) ? "猜对了！" : "答案揭晓" }} {{ answer }}
      </h3>
      <p>{{ item[1] }}</p>
      <button class="btn" @click="start">再来一局</button></template
    >
  </template>
  <template v-else-if="!done">
    <p>第 {{ index + 1 }} / 5 题　·　已答对 {{ score }} 题</p>
    <div class="panel">
      <template v-if="id === 'pitch'"
        ><h3>第二个音比第一个音？</h3>
        <button class="btn" @click="play">
          {{ played ? "重新播放" : "播放两个音" }}
        </button></template
      >
      <h3 v-else-if="id === 'emoji'" style="font-size: clamp(34px, 6vw, 52px)">
        {{ item[2] }}
      </h3>
      <h3 v-else>{{ answer }}</h3>
      <div class="row">
        <button
          v-for="opt in options"
          :disabled="!!choice || (id === 'pitch' && !played)"
          @click="submit(opt)"
        >
          {{ id === "jp" ? jp.find((x) => x[0] === opt)![1] : opt }}
        </button>
      </div>
      <p v-if="choice">
        {{
          choice === answer
            ? "答对了！"
            : "正确答案是 " + (id === "jp" ? item[1] : answer)
        }}
        {{ id === "emoji" ? item[3] : "" }}
      </p>
      <button v-if="choice" class="btn" @click="advance">
        {{ index === 4 ? "查看成绩" : "下一题" }}
      </button>
    </div>
  </template>
  <div class="panel" v-else>
    <p>本轮成绩</p>
    <div class="large">{{ score }} / 5</div>
    <button class="btn" @click="start">再来一局</button>
  </div>
  <p role="status">{{ msg }}</p>
</template>
<style scoped>
.line {
  display: flex;
  justify-content: center;
  gap: 4px;
  margin: 5px auto;
}
.line b {
  width: clamp(30px, 8vw, 46px);
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  background: #e3eae8;
  border-radius: 7px;
  text-transform: uppercase;
}
.line .hit {
  background: #81daad;
}
.line .near {
  background: #ffda68;
}
</style>
