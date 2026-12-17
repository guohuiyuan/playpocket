<script setup lang="ts">
import { computed, ref } from "vue";
import { load, save, pick } from "../core";
import { roles, chapters, endings } from "../shared";
const mode = ref(0),
  chapter = computed(() => chapters[mode.value]);
const identity = ref(""),
  branch = ref(-1),
  ending = ref(-1),
  fresh = ref(false);
const unlocked = ref(load<number[]>("life-endings", []));
const step = computed(() =>
  !identity.value ? 0 : branch.value < 0 ? 1 : ending.value < 0 ? 2 : 3,
);
const path = computed(() => chapter.value.paths[branch.value]);
const steps = ["选故事", "第一次选择", "第二次选择", "看结局"];
const collected = (i: number) =>
  unlocked.value.filter((n) => Math.floor(n / 4) === i).length;
const branchCount = (i: number) =>
  unlocked.value.filter((n) => Math.floor(n / 2) === mode.value * 2 + i).length;
function reset(i: number) {
  mode.value = i;
  identity.value = "";
  branch.value = -1;
  ending.value = -1;
}
function start() {
  reset(mode.value);
  identity.value =
    pick(["云朵港", "风车镇", "蓝莓岛", "月亮谷"]) +
    "的" +
    pick(["邮差", "修钟师", "小厨师", "画家"]) +
    " · " +
    pick(roles);
}
function finish(i: number) {
  const n = 4 * mode.value + 2 * branch.value + i;
  ending.value = n;
  fresh.value = !unlocked.value.includes(n);
  if (fresh.value) {
    unlocked.value.push(n);
    save("life-endings", unlocked.value);
  }
}
function goBack() {
  if (ending.value >= 0) ending.value = -1;
  else if (branch.value >= 0) branch.value = -1;
  else reset(mode.value);
}
</script>
<template>
  <p>选一个故事，抽取身份，再做两次选择。每条路线对应一个结局。</p>
  <ol class="steps" aria-label="游戏进度">
    <li
      v-for="(name, i) of steps"
      :class="{ done: i <= step }"
      :aria-current="i === step ? 'step' : undefined"
    >
      <b>{{ i < step ? "✓" : i + 1 }}</b>{{ name }}
    </li>
  </ol>
  <div v-if="!step || step === 3" class="row">
    <button
      v-for="(c, i) in chapters"
      :class="{ on: i === mode }"
      :aria-pressed="i === mode"
      :aria-label="c.name"
      @click="reset(i)"
    >
      {{ c.name }} <small>{{ collected(i) }}/4</small>
    </button>
  </div>
  <div class="panel" aria-live="polite">
    <div v-if="!step" class="large">{{ chapter.icon }}</div>
    <p v-else class="identity">
      {{ chapter.icon }} {{ chapter.name }} · 你是{{ identity }}
    </p>
    <template v-if="step === 0">
      <p class="passage">{{ chapter.intro }}</p>
      <button class="btn" @click="start">抽取身份</button>
      <p class="hint">身份只影响角色设定，结局由你的选择决定。</p>
    </template>
    <template v-else-if="step < 3">
      <p v-if="step === 2" class="hint">上一步 · {{ path.label }}</p>
      <p class="passage">{{ step === 1 ? chapter.intro : path.scene }}</p>
      <strong>{{
        step === 1 ? "你打算怎么做？" : "最后一步，你选哪一个？"
      }}</strong>
      <div v-if="step === 1" class="options-life">
        <button
          v-for="(r, i) in chapter.paths"
          :aria-label="r.label"
          @click="branch = i"
        >
          {{ r.label }}<small>已探索 {{ branchCount(i) }} / 2</small>
        </button>
      </div>
      <div v-else class="options-life">
        <button
          v-for="(label, i) in path.choices"
          :aria-label="label"
          @click="finish(i)"
        >
          {{ label
          }}<small>{{
            unlocked.includes(mode * 4 + branch * 2 + i) ? "已走过" : "未探索"
          }}</small>
        </button>
      </div>
    </template>
    <template v-else>
      <p class="hint">{{ path.label }} → {{ path.choices[ending % 2] }}</p>
      <h3>{{ fresh ? "新结局" : "重温结局" }} · {{ endings[ending][0] }}</h3>
      <p class="passage">{{ endings[ending][1] }}</p>
      <strong v-if="unlocked.length === 8">八个结局全部收集完成！</strong>
      <div class="row">
        <button @click="goBack">换个选择</button
        ><button class="btn" @click="start">重新出发</button>
      </div>
    </template>
  </div>
  <button v-if="step === 1 || step === 2" @click="goBack">上一步</button>
  <details>
    <summary>结局图鉴 · {{ unlocked.length }} / 8</summary>
    <div class="album">
      <div v-for="(e, i) in endings">
        <small>{{ chapters[Math.floor(i / 4)].name }} · {{ (i % 4) + 1 }}</small
        ><b>{{ unlocked.includes(i) ? e[0] : "尚未发现" }}</b>
      </div>
    </div>
  </details>
</template>
<style scoped>
.steps {
  display: flex;
  list-style: none;
  margin: 22px auto;
  padding: 0;
  max-width: 480px;
}
.steps li {
  flex: 1;
  font-size: 13px;
  color: var(--muted);
  position: relative;
}
.steps li:not(:first-child):before {
  content: "";
  position: absolute;
  height: 2px;
  background: var(--line);
  right: calc(50% + 17px);
  top: 13px;
  width: calc(100% - 34px);
}
.steps b {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--line);
  margin: 0 auto 6px;
}
.steps .done b {
  background: var(--accent);
  color: var(--surface);
}
.steps .done:not(:first-child):before {
  background: var(--accent);
}
.steps [aria-current] {
  font-weight: bold;
  color: var(--accent);
}
.game .identity {
  color: var(--accent);
  font-weight: 600;
}
.game .passage {
  font-size: 17px;
  line-height: 1.85;
  color: var(--ink);
  max-width: 26em;
  margin: 18px auto;
  text-wrap: pretty;
}
.options-life,
.album {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 16px auto 0;
  max-width: 460px;
}
.game .options-life button:not(.tile):not(.btn) {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-direction: column;
  background: var(--wash);
  color: var(--accent);
  border-color: var(--line);
  font-weight: bold;
  padding: 14px 2px;
}
.game .options-life button:not(.tile):not(.btn):hover {
  border-color: var(--accent);
}
.options-life small,
.album small {
  font-weight: 400;
  color: var(--muted);
  font-size: 12px;
}
details {
  margin-top: 22px;
}
summary {
  cursor: pointer;
}
.album div {
  display: grid;
  gap: 6px;
  background: var(--wash);
  padding: 10px;
  border-radius: 12px;
}
</style>
