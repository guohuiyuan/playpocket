<script setup lang="ts">
import { ref } from "vue";
import regions from "../packs/regions.json";
import { weighted } from "../rules";
import { load, save } from "../core";
const seen = ref(load<string[]>("regions", []));
const line = ref("");
function go() {
  if (Math.random() <= 1 / 16) {
    line.value = "这次没能出生，再试一次吧";
    return;
  }
  const place = weighted(regions);
  const gender = weighted([
    { name: "男孩子", weight: 50707 },
    { name: "女孩子", weight: 48292 },
    { name: "雌雄同体", weight: 1001 },
  ]);
  line.value = "你出生在 " + place.name + "，是" + gender.name + "。";
  if (!seen.value.includes(place.name)) {
    seen.value.unshift(place.name);
    save("regions", seen.value);
  }
}
</script>
<template>
  <p>按原版 {{ regions.length }} 个地区的权重随机选择，仅供娱乐。</p>
  <div class="panel">
    <div class="large">🌏</div>
    <h3>{{ line || "下一站会是哪里？" }}</h3>
    <button class="btn" @click="go">重新投胎</button>
  </div>
  <details>
    <summary>去过 {{ seen.length }} 个地区</summary>
    <p>{{ seen.join(" · ") }}</p>
  </details>
</template>
