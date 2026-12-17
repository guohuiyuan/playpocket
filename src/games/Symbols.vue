<script setup lang="ts">
import { ref, computed } from "vue";
import { dataset } from "../datasets";
const { data, failed, retry } = dataset<string[][]>("symbols");
const raw = ref("你在干什么");
const map = computed(() => new Map(data.value?.map(([k, v]) => [k, v])));
</script>
<template>
  <p>按读音把汉字换成表情</p>
  <textarea v-model="raw" maxlength="500" aria-label="原句" /><button
    v-if="failed"
    @click="retry"
  >
    重试
  </button>
  <div class="panel" v-else>
    <h3>
      {{ data ? [...raw].map((c) => map.get(c) || c).join("") : "加载字典中…" }}
    </h3>
  </div>
</template>
