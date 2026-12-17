<script setup lang="ts">
import { ref, computed } from "vue";
import { dataset } from "../datasets";
import { pick } from "../core";
const { restricted } = defineProps<{ restricted: boolean }>();
const { data, failed, retry } = dataset<string[][]>("dish");
const q = ref(""),
  dish = ref<string[]>();
const results = computed(
  () =>
    data.value?.filter(([name, materials]) =>
      [name, materials].join(" ").includes(q.value.trim()),
    ) ?? [],
);
function draw() {
  dish.value =
    pick(results.value.filter((x) => x[0] !== dish.value?.[0])) ||
    results.value[0];
}
</script>
<template>
  <button v-if="failed" @click="retry">重试</button>
  <p v-else-if="!data">正在翻开菜谱…</p>
  <template v-else>
    <div class="row">
      <input
        v-if="!restricted"
        v-model="q"
        @input="dish = undefined"
        aria-label="查菜谱"
        placeholder="搜索菜名或食材"
      /><select v-model="dish" aria-label="选择菜谱">
        <option :value="undefined">{{ results.length }} 道菜谱</option>
        <option v-for="r in results" :value="r">{{ r[0] }}</option>
      </select>
    </div>
    <button class="btn" :disabled="!results.length" @click="draw">
      {{ dish ? "再换一道" : "随机出菜" }}
    </button>
    <div class="panel" v-if="dish">
      <h3>{{ dish[0] }}</h3>
      <p>{{ dish[1] }}</p>
      <p style="white-space: pre-line; text-align: left">{{ dish[2] }}</p>
    </div>
    <div v-else class="panel">
      <div class="large">🥢</div>
      <h3>{{ results.length ? "把这顿饭交给运气" : "没有找到相关菜谱" }}</h3>
    </div></template
  >
</template>
