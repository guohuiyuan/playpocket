<script setup lang="ts">
import { ref, computed } from "vue";
import posts from "../packs/posts.json";
import { shuffle } from "../core";
const name = ref("阿咪"),
  deck = ref<string[]>([]),
  current = ref("");
const content = computed(() =>
  current.value.replaceAll("阿咪", () => name.value.trim() || "阿咪"),
);
function draw() {
  if (!deck.value.length) deck.value = shuffle(posts);
  current.value = deck.value.pop()!;
}
</script>
<template>
  <p>填一个昵称，抽一篇发癫小作文。</p>
  <input v-model="name" aria-label="昵称" maxlength="22" />
  <div class="panel">
    <p style="white-space: pre-line">{{ content || "今天想对谁说？" }}</p>
  </div>
  <button class="btn" @click="draw">
    {{ current ? "换一篇" : "开始发癫" }}
  </button>
</template>
