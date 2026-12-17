<script setup lang="ts">
import { ref } from "vue";
import { dateKey } from "../core";
defineProps<{ restricted: boolean }>();
import { themes } from "../shared";
const name = ref("小春"),
  theme = ref(0),
  result = ref(""),
  rank = ref(0);
function read() {
  let n = 2166136261;
  for (const c of [dateKey(), theme.value, name.value.trim() || "旅人"].join(
    "/",
  ))
    n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  const next = () => {
    n ^= n << 13;
    n ^= n >>> 17;
    n ^= n << 5;
    return n >>> 0;
  };
  const [a, b, c] = themes[theme.value].slice(1).map((s) => {
    const list = s.split("|");
    return list[next() % list.length];
  });
  result.value = a + b + "，" + c + "。";
  if (theme.value === 2)
    result.value += [
      " (｡･ω･｡)",
      " (≧▽≦)",
      " ( ´ ▽ ` )ﾉ",
      " (๑•̀ㅂ•́)و✧",
      " ฅ^ω^ฅ",
    ][next() % 5];
  rank.value = next() % 101;
}
</script>
<template>
  <p>每天用同一个名字会得到同一份结果。离线题库，仅供娱乐。</p>
  <div class="row">
    <button
      v-for="(t, i) in themes"
      :class="{ on: i === theme }"
      @click="
        theme = i;
        result = '';
      "
    >
      {{ t[0] }}
    </button>
  </div>
  <div class="row">
    <select
      v-if="restricted"
      aria-label="测定名字"
      v-model="name"
      @change="result = ''"
    >
      <option
        v-for="n in [
          '小春',
          '小夏',
          '小秋',
          '小冬',
          '小星',
          '阿橘',
          '团子',
          '小满',
          '海盐',
          '薄荷',
          '晚风',
          '棉花糖',
        ]"
      >
        {{ n }}
      </option>
    </select>
    <input
      v-else
      maxlength="24"
      aria-label="测定名字"
      v-model="name"
      @input="result = ''"
      @keyup.enter="read"
    />
    <button class="btn" @click="read">开始测定</button>
  </div>
  <div class="panel" v-if="result" aria-live="polite">
    <small>{{ name.trim() || "旅人" }} · {{ themes[theme][0] }}</small>
    <h3>{{ result }}</h3>
    <p>今日幸运值 {{ rank }} / 100</p>
  </div>
</template>
