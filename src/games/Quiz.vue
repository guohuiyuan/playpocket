<script setup lang="ts">
import { computed, ref, watchEffect, shallowRef, onUnmounted } from "vue";
import { pick, shuffle, grade } from "../core";
import { dataset } from "../datasets";
import { idioms } from "../data";
import { idiomHint, puzzleIndex } from "../play";
import { dateKey, load, save } from "../core";
import { tone } from "../audio";
const { id, restricted } = defineProps<{ id: string; restricted: boolean }>();
const length = ref(5),
  word = id === "word",
  idiom = id === "idiom",
  guess = word || idiom;
const entries = shallowRef<string[][]>([]),
  english = shallowRef<[string[], string[]][]>([]),
  hints = ref(restricted);
const ready = ref(!guess && id !== "jp"),
  failed = ref(false),
  jpSearch = ref("");
const answers = computed(() =>
  word ? english.value[length.value - 5][0].map((x) => [x]) : entries.value,
);
const dict = computed(
  () =>
    new Set(
      word
        ? english.value[length.value - 5].flat()
        : entries.value.map((x) => x[0]),
    ),
);
const pronunciation = computed(
  () => new Map(entries.value.map((x) => [x[0], x[1].split(" ")])),
);
function pinyinGrade(w: string, i: number) {
  const target = pronunciation.value.get(answer.value)!,
    part = pronunciation.value.get(w)?.[i];
  return target[i] === part
    ? "hit"
    : part && target.includes(part)
      ? "near"
      : "";
}
const grammar = computed(() =>
  entries.value
    .filter((x) =>
      x
        .slice(0, 4)
        .join(" ")
        .toLowerCase()
        .includes(jpSearch.value.trim().toLowerCase()),
    )
    .slice(0, 20),
);
const showOptions = ref(false),
  keys = ref<string[]>([]),
  chosen = ref<number[]>([]);
function fill(i: number) {
  if (chosen.value.includes(i) || entry.value.length >= 4) return;
  chosen.value.push(i);
  entry.value += keys.value[i];
}
const pitchMode = ref(0);
const notes = ["C", "D", "E", "F", "G", "A", "B"];
const rounds = ref<string[]>([]);
const daily = ref(guess),
  today = ref(dateKey());
const dailyKey = computed(
  () => "puzzle-v2-" + id + "-" + (word ? length.value : 4),
);
function storePuzzle() {
  if (daily.value)
    save(dailyKey.value, { date: today.value, rows: rows.value });
}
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
  guess
    ? answers.value
    : id === "jp"
      ? entries.value.filter((x) => x[1])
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
    sounds =
      pitchMode.value === 2
        ? [tone(base, 0.8)]
        : [tone(base), tone(next, 0.52, 0.72)];
    played.value = true;
  } catch {
    msg.value = "浏览器暂时无法播放音频，请检查声音权限";
  }
}
function question() {
  entry.value = "";
  chosen.value = [];
  showOptions.value = false;
  choice.value = "";
  played.value = false;
  msg.value = "";
  if (id === "pitch") {
    if (pitchMode.value === 2) {
      const n = pick([0, 1, 2, 3, 4, 5, 6]);
      base = 60 + [0, 2, 4, 5, 7, 9, 11][n];
      answer.value = notes[n];
      options.value = notes;
      return;
    }
    base = pick([53, 55, 60, 62, 65, 67]);
    next =
      base +
      pick(
        pitchMode.value === 1 ? [-2, -1, 1, 2] : [-7, -5, -4, -2, 2, 4, 5, 7],
      );
    answer.value = next > base ? "更高" : "更低";
    options.value = ["更高", "更低"];
    return;
  }
  const list = [
    ...new Set(
      pool.value.map((x) => x[0]).filter((x) => !used.value.includes(x)),
    ),
  ];
  answer.value = daily.value
    ? list[puzzleIndex(today.value, list.length)]
    : pick(list);
  used.value.push(answer.value);
  if (daily.value) {
    // Reloading a daily board preserves its distractors and their order.
    let seed = Number(today.value.replaceAll("-", "")) + list.length;
    const ranked = list.map((x) => ({
      x,
      key: (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0),
    }));
    ranked.sort((a, b) => a.key - b.key);
    const subset = ranked.slice(0, 9).map((v) => v.x);
    if (!subset.includes(answer.value))
      subset[seed % subset.length] = answer.value;
    options.value = subset;
    return;
  }
  options.value = shuffle([
    answer.value,
    ...shuffle(list.filter((x) => x !== answer.value)).slice(0, guess ? 8 : 3),
  ]);
  if (id === "emoji")
    keys.value = shuffle([
      ...answer.value,
      ...shuffle(
        [...new Set(options.value.join(""))].filter(
          (c) => !answer.value.includes(c),
        ),
      ).slice(0, 8),
    ]);
}
function start() {
  stop();
  hints.value = restricted;
  rounds.value = [];
  rows.value = [];
  score.value = 0;
  index.value = 0;
  entry.value = "";
  used.value = [];
  today.value = dateKey();
  question();
  if (daily.value) {
    const state = load(dailyKey.value, { date: "", rows: [] as string[] });
    if (state.date === today.value) rows.value = state.rows;
  }
}
function submit(s: string) {
  const w = word ? s.trim().toLowerCase() : s.trim();
  if (id === "emoji" && !/^[一-龥]{4}$/.test(w)) {
    msg.value = "请填入四个汉字";
    return;
  }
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
    if (!dict.value.has(w)) {
      msg.value = "原词库里没有这个词，不扣次数";
      return;
    }
    if (rows.value.includes(w)) {
      msg.value = "已经猜过啦";
      return;
    }
    entry.value = "";
    msg.value = "";
    rows.value.push(w);
    storePuzzle();
  } else if (!choice.value) {
    msg.value = "";
    choice.value = w;
    if (id === "emoji") {
      entry.value = w;
      rounds.value.push(
        item.value[2] +
          " · " +
          answer.value +
          (w === answer.value ? " ✓" : " · 你填了" + w),
      );
    }
    if (id === "pitch")
      rounds.value.push(
        (w === answer.value ? "✓ " : "✕ ") +
          (pitchMode.value === 2
            ? "音名 " + answer.value + "4"
            : "第二音" +
              answer.value +
              " " +
              Math.abs(next - base) +
              " 个半音") +
          (w === answer.value ? "" : "，你选了" + w),
      );
    if (w === answer.value) score.value++;
  }
}
function advance() {
  stop();
  index.value++;
  if (index.value < 5) question();
}
let retry: () => void;
if (ready.value) start();
else {
  const request = dataset<string[][] | [string[], string[]][]>(id, (rows) => {
    if (word) english.value = rows as [string[], string[]][];
    else entries.value = rows as string[][];
    start();
    ready.value = true;
  });
  retry = request.retry;
  // Forward network or decompression errors to the retry control.
  watchEffect(() => {
    failed.value = request.failed.value;
  });
}
</script>
<template>
  <button v-if="failed" @click="retry">重新加载题库</button>
  <p v-else-if="!ready">正在加载原版题库…</p>
  <template v-else-if="guess">
    <div class="row">
      <button
        :class="{ on: daily }"
        @click="
          daily = true;
          start();
        "
      >
        每日一题</button
      ><button
        :class="{ on: !daily }"
        @click="
          daily = false;
          start();
        "
      >
        自由练习
      </button>
    </div>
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
      <template v-if="idiom && !done">
        <p class="clue">{{ idiomHint(item) }}</p>
        <p class="hint">首字读音 · {{ item[1].split(" ")[0] }}</p>
      </template>
      <p v-if="idiom && !done && rows.length >= 2">
        首字提示 · {{ answer[0] }}
      </p>
      <p v-if="word">四级词库 · {{ pool.length }} 个单词</p>
      <div class="line" v-for="r of rows">
        <div v-for="(mark, i) of grade(answer, r)">
          <small v-if="idiom" :class="pinyinGrade(r, i)">{{
            pronunciation.get(r)?.[i]
          }}</small><b :class="mark">{{ r[i] }}</b>
        </div>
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
      <button v-if="!restricted" @click="hints = !hints">
        {{ hints ? "收起提示" : "查看候选词" }}
      </button>
      <div class="row" v-if="hints">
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
      <template v-if="idiom"
        ><p v-for="line of item.slice(1)">{{ line }}</p></template
      >
      <p v-if="daily">今日挑战已结束，明天再来！</p>
      <button
        class="btn"
        @click="
          daily = false;
          start();
        "
      >
        {{ daily ? "继续练习" : "再来一局" }}
      </button></template
    >
  </template>
  <template v-else-if="!done">
    <div class="row" v-if="id === 'pitch'">
      <button
        v-for="(label, i) in ['音高对比', '半音挑战', '听音辨名']"
        :class="{ on: i === pitchMode }"
        @click="
          if (i !== pitchMode) {
            pitchMode = i;
            start();
          }
        "
      >
        {{ label }}
      </button>
    </div>
    <p>第 {{ index + 1 }} / 5 题　·　已答对 {{ score }} 题</p>
    <div class="panel">
      <template v-if="id === 'pitch'"
        ><h3>
          {{ pitchMode === 2 ? "这是哪个音？" : "第二个音比第一个音？" }}
        </h3>
        <p class="hint">
          {{
            [
              "比较两个音的高低",
              "两个音只相差一至两个半音",
              "从 C4 到 B4 的七个自然音中选一个",
            ][pitchMode]
          }}
        </p>
        <button class="btn" @click="play">
          {{
            played ? "重新播放" : pitchMode === 2 ? "播放单音" : "播放两个音"
          }}
        </button></template
      >
      <h3 v-else-if="id === 'emoji'" style="font-size: clamp(34px, 6vw, 52px)">
        {{ item[2] }}
      </h3>
      <h3 v-else>{{ answer }}</h3>
      <template v-if="id === 'emoji' && !choice">
        <form class="row" v-if="!restricted" @submit.prevent="submit(entry)">
          <input
            v-model="entry"
            maxlength="4"
            placeholder="填入四字成语"
            aria-label="谜底"
            @input="msg = ''"
          />
          <button class="btn" :disabled="!entry">提交</button>
        </form>
        <template v-else>
          <div class="line">
            <b v-for="i in 4">{{ entry[i - 1] || "·" }}</b>
          </div>
          <div class="keys">
            <button
              v-for="(letter, i) in keys"
              :disabled="chosen.includes(i) || entry.length === 4"
              @click="fill(i)"
            >
              {{ letter }}
            </button>
          </div>
          <div class="row">
            <button
              :disabled="!entry"
              @click="
                chosen.pop();
                entry = entry.slice(0, -1);
              "
            >
              退一格</button
            ><button
              class="btn"
              :disabled="entry.length !== 4"
              @click="submit(entry)"
            >
              提交
            </button>
          </div>
        </template>
        <button
          @click="showOptions = !showOptions"
          :aria-expanded="showOptions"
        >
          {{ showOptions ? "收起候选" : "查看候选" }}
        </button>
      </template>
      <div
        class="row options-list"
        v-if="id !== 'emoji' || (showOptions && !choice)"
      >
        <button
          v-for="opt in options"
          :disabled="!!choice || (id === 'pitch' && !played)"
          @click="submit(opt)"
        >
          {{ id === "jp" ? pool.find((x) => x[0] === opt)![1] : opt }}
        </button>
      </div>
      <p v-if="choice">
        {{
          choice === answer
            ? id === "emoji"
              ? "答对了！" + answer
              : "答对了！"
            : "正确答案是 " + (id === "jp" ? item[1] : answer)
        }}
        {{ id === "emoji" ? item[3] : "" }}
      </p>
      <details v-if="id === 'jp' && choice">
        <summary>接续、讲解与例句</summary>
        <p style="white-space: pre-line; text-align: left">
          {{ item.slice(2).join("\n") }}
        </p>
      </details>
      <button v-if="choice" class="btn" @click="advance">
        {{ index === 4 ? "查看成绩" : "下一题" }}
      </button>
    </div>
  </template>
  <div class="panel" v-else>
    <p>本轮成绩</p>
    <div class="large">{{ score }} / 5</div>
    <p v-for="(r, i) in rounds">{{ i + 1 }} · {{ r }}</p>
    <button class="btn" @click="start">再来一局</button>
  </div>
  <details v-if="id === 'jp' && ready">
    <summary>语法查询 · {{ entries.length }} 条</summary>
    <input
      v-if="!restricted"
      v-model="jpSearch"
      placeholder="语法、含义或 N1–N5"
      aria-label="查语法"
    /><select v-else v-model="jpSearch">
      <option value="">全部</option>
      <option v-for="i in 5">{{ "n" + i }}</option>
    </select>
    <p>显示前 20 条</p>
    <details v-for="s in grammar">
      <summary>{{ s[0] }}</summary>
      <p style="white-space: pre-line; text-align: left">
        {{ s.slice(1).join("\n") }}
      </p>
    </details>
  </details>
  <p role="status">{{ msg }}</p>
</template>
<style scoped>
.keys {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 5px;
  max-width: 340px;
  margin: 14px auto;
}
.game .keys button:not(.btn):not(.tile) {
  padding: 9px 0;
  font-size: 18px;
}
form input[aria-label="谜底"] {
  width: 9em;
  letter-spacing: 1px;
  text-align: center;
}

.panel .clue {
  margin: 0 auto 6px;
  max-width: 30em;
  color: var(--ink);
  font-size: 18px;
  font-weight: 600;
  line-height: 1.6;
  text-wrap: pretty;
}
.line {
  display: flex;
  justify-content: center;
  gap: 4px;
  margin: 5px auto;
}
.line small {
  display: block;
  font-size: 13px;
  border-radius: 5px;
  padding: 3px 0;
  margin-bottom: 3px;
}
.line div {
  min-width: 48px;
}
.line div b {
  width: 100%;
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
