<script setup lang="ts">
import { computed, ref } from "vue";
import combos from "../packs/mix.json";
import { pick } from "../core";
defineProps<{ restricted: boolean }>();
const remote = ref<Record<string, number>>({}),
  left = ref("😀"),
  right = ref("🐱"),
  urls = ref<string[]>([]),
  pending = ref(false),
  visible = ref(false);
async function initOnline() {
  if (import.meta.env.MODE === "bilibili" || import.meta.env.MODE === "douyin")
    return;
  remote.value = (await import("../packs/emojidates.json")).default;
}
function lookup() {
  if (import.meta.env.MODE === "bilibili" || import.meta.env.MODE === "douyin")
    return;
  const code = (s: string) => "u" + s.codePointAt(0)!.toString(16);
  const url = (x: string, y: string) =>
    "https://www.gstatic.com/android/keyboard/emojikitchen/" +
    remote.value[x] +
    "/" +
    code(x) +
    "/" +
    code(x) +
    "_" +
    code(y) +
    ".png";
  pending.value = true;
  visible.value = true;
  urls.value = Array.from(
    new Set([url(left.value, right.value), url(right.value, left.value)]),
  );
}
const keys = [...new Set(combos.flatMap((s) => s.split("_")))];
const char = (s: string) => String.fromCodePoint(parseInt(s.slice(1), 16));
const a = ref("u1f600"),
  b = ref("u1f431");
const file = computed(() =>
  combos.includes(a.value + "_" + b.value)
    ? a.value + "_" + b.value
    : b.value + "_" + a.value,
);
function random() {
  [a.value, b.value] = pick(combos.filter((k) => k !== file.value)).split("_");
}
</script>
<template>
  <p>上下各选一个表情，也可以选两个一样的。共 {{ combos.length }} 种组合。</p>
  <div class="panel">
    <div class="faces">
      <button
        v-for="k of keys"
        :aria-pressed="k === a"
        :class="{ on: k === a }"
        @click="a = k"
      >
        {{ char(k) }}
      </button>
    </div>
    <div class="row">
      <strong>{{ char(a) }} + {{ char(b) }} ＝</strong
      ><img
        :src="'./mix/' + file + '.png'"
        alt="组合贴纸"
        width="132"
        height="132"
      />
    </div>
    <div class="faces">
      <button
        v-for="k of keys"
        :aria-pressed="k === b"
        :class="{ on: k === b }"
        @click="b = k"
      >
        {{ char(k) }}
      </button>
    </div>
  </div>
  <div class="row">
    <button class="btn" @click="random">随机组合</button
    ><a
      v-if="!restricted"
      :href="'./mix/' + file + '.png'"
      download="组合贴纸.png"
      >下载 PNG</a
    >
  </div>
  <details v-if="!restricted" @toggle="initOnline">
    <summary>更多表情 · 在线查找</summary>
    <p class="hint">
      选好后点击查找，会从 Google 表情厨房读取图片。部分组合没有原图。
    </p>
    <div class="row">
      <select aria-label="在线左表情" v-model="left" @change="visible = false">
        <option v-for="k in Object.keys(remote)">{{ k }}</option>
      </select>
      <select aria-label="在线右表情" v-model="right" @change="visible = false">
        <option v-for="k in Object.keys(remote)">{{ k }}</option>
      </select>
      <button :disabled="!Object.keys(remote).length" @click="lookup">
        在线查找
      </button>
    </div>
    <template v-if="visible"
      ><img
        v-if="urls.length"
        :key="urls[0]"
        :src="urls[0]"
        width="140"
        alt="在线组合"
        referrerpolicy="no-referrer"
        @load="pending = false"
        @error="urls.shift()"
      />
      <p v-if="!urls.length">暂时没有可用的原图，请换一组或检查网络。</p>
      <p v-else-if="pending">正在查找…</p></template
    >
  </details>
</template>
<style scoped>
details {
  margin: 20px auto;
}
summary {
  cursor: pointer;
}
.faces {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  max-width: 490px;
  gap: 4px;
  margin: auto;
}
.game .faces button:not(.tile):not(.btn) {
  font-size: 23px;
  padding: 4px 0;
  min-width: 0;
}
.game .faces button.on:not(.tile) {
  box-shadow: inset 0 0 0 2px var(--accent);
  background: var(--wash);
}
strong {
  font-size: 24px;
}
a {
  color: var(--accent);
}
@media (max-width: 580px) {
  .faces {
    grid-template-columns: repeat(5, 1fr);
  }
  .panel {
    padding: 12px;
  }
}
</style>
