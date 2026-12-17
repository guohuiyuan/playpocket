<script setup lang="ts">
import pics from "../packs/pig.json";
import { computed, ref, watch } from "vue";

import { connected } from "../material";
import Original from "../Original.vue";
const q = ref(""),
  index = ref(0);
const results = computed(() => {
  const term = q.value.trim();
  return /^\d+$/.test(term)
    ? pics.filter((x) => x.id === term)
    : pics.filter((x) => x.title.includes(term));
});
const item = computed(() => results.value[index.value]);
watch(q, () => (index.value = 0));
function move(n: number) {
  index.value = (index.value + n + results.value.length) % results.value.length;
}
</script>
<template>
  <input
    v-model="q"
    type="search"
    aria-label="搜索猪猪"
    placeholder="关键词或编号"
    maxlength="45"
  />
  <div v-if="item" class="panel">
    <p>第 {{ index + 1 }} / {{ results.length }} 张 · ID {{ item.id }}</p>
    <Original :path="'Pig/assets/' + item.filename" :alt="item.title"
      ><div class="large">🐷</div></Original
    >
    <h3>{{ item.title }}</h3>
    <p v-if="!connected">
      已加载 {{ pics.length }} 条索引，选择原包或在线原图查看图片。
    </p>
    <div class="row">
      <button @click="move(-1)">上一张</button
      ><button
        class="btn"
        @click="move(1 + Math.floor(Math.random() * (results.length - 1)))"
      >
        随机猪猪</button
      ><button @click="move(1)">下一张</button>
    </div>
  </div>
  <p v-else>没找到匹配的表情，换个关键词试试。</p>
</template>
