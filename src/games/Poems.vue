<script setup lang="ts">
import { computed, ref, onUnmounted } from "vue";
import poems from "../packs/poems.json";
import { shuffle, load, save } from "../core";
const index = ref(0),
  quiz = ref(false),
  chosen = ref(0),
  score = ref(0),
  tries = ref(0);
const poem = computed(() => poems[index.value]);
const options = ref<typeof poems>([]);
const learned = ref(load<number[]>("poems", []));
const canSpeak = "speechSynthesis" in window;
const stop = () => {
  if (canSpeak) speechSynthesis.cancel();
};
onUnmounted(stop);
const warning = ref("");
function read() {
  warning.value = "";

  stop();
  const speech = new SpeechSynthesisUtterance(
    poem.value.kami_kana +
      (quiz.value && !chosen.value ? "" : "、" + poem.value.simo_kana),
  );
  speech.onerror = (e) => {
    if (!["interrupted", "canceled"].includes(e.error))
      warning.value = "当前设备无法朗读日语，可参考下方假名。";
  };
  speech.lang = "ja-JP";
  speech.rate = 0.85;
  speechSynthesis.speak(speech);
}
function show(n: number) {
  stop();
  index.value = (n + 100) % 100;
  chosen.value = 0;
  options.value = shuffle([
    poem.value,
    ...shuffle(poems.filter((v) => v.no !== poem.value.no)).slice(0, 3),
  ]);
}
function random() {
  show(index.value + 1 + Math.floor(Math.random() * 99));
}
function answer(n: number) {
  if (chosen.value) return;
  chosen.value = n;
  tries.value++;
  if (n === poem.value.no) {
    score.value++;
    if (!learned.value.includes(n)) {
      learned.value.push(n);
      save("poems", learned.value);
    }
  }
}
</script>
<template>
  <div class="row">
    <button
      :class="{ on: !quiz }"
      @click="
        quiz = false;
        show(index);
      "
    >
      读歌牌</button
    ><button
      :class="{ on: quiz }"
      @click="
        quiz = true;
        random();
      "
    >
      对下句
    </button>
  </div>
  <div v-if="!quiz" class="row">
    <button @click="show(index - 1)">上一首</button>
    <select
      aria-label="歌牌编号"
      :value="index"
      @change="show(Number(($event.target as HTMLSelectElement).value))"
    >
      <option v-for="(p, i) in poems" :value="i">第 {{ p.no }} 首</option>
    </select>
    <button @click="show(index + 1)">下一首</button>
  </div>
  <p v-else>
    本轮答对 {{ score }} / {{ tries }} · 已答对 {{ learned.length }} / 100 首
  </p>
  <div class="panel poem">
    <img
      v-if="!quiz || chosen"
      :src="'./hyaku/' + poem.no + '.jpg'"
      :alt="poem.sakusya"
    />
    <div>
      <small
        >第 {{ poem.no }} 首 · {{ poem.sakusya }}<br />{{
          poem.sakusya_kana
        }}</small
      >
      <h3>{{ poem.kami }}</h3>
      <p>{{ poem.kami_kana }}</p>
      <template v-if="!quiz || chosen"
        ><h3>{{ poem.simo }}</h3>
        <p>{{ poem.simo_kana }}</p></template
      >
    </div>
  </div>
  <div v-if="quiz && !chosen" class="answers">
    <button v-for="p of options" @click="answer(p.no)">{{ p.simo }}</button>
  </div>
  <p v-if="chosen" role="status">
    {{ chosen === poem.no ? "答对了！" : "这首的下句是「" + poem.simo + "」" }}
  </p>
  <div class="row">
    <button v-if="canSpeak" @click="read">朗读</button
    ><button class="btn" @click="random">
      {{ quiz ? "下一题" : "随机一首" }}
    </button>
  </div>
  <p v-if="warning" role="status">{{ warning }}</p>
</template>
<style scoped>
.poem {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
}
.poem img {
  width: 155px;
  max-height: 235px;
  object-fit: contain;
  border-radius: 8px;
}
.poem h3 {
  font-family: "Yu Mincho", serif;
  font-size: 20px;
  margin-bottom: 4px;
}
.answers {
  display: grid;
  gap: 9px;
  max-width: 440px;
  margin: auto;
}
</style>
