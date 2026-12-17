<script setup lang="ts">
import { computed, ref } from "vue";
import Studio from "../Studio.vue";
import { frequency } from "../core";
import { encode, decode } from "../codec";
const { id } = defineProps<{ id: string }>();
const text = ref(
  id === "words"
    ? "晴天 阳光 海边 晴天 夏天 晴天 微风 阳光 夏天 晴天"
    : "Hello PlayPocket",
);
const mode = ref("翻转"),
  output = ref("");
function convert(reverse = false) {
  const start = mode.value === "卦象" ? 0x4dc0 : 0x4e00,
    bits = mode.value === "卦象" ? 6 : 8;
  try {
    output.value =
      mode.value === "翻转"
        ? [...text.value.toLowerCase()]
            .reverse()
            .map(
              (c) =>
                "ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz"[
                  "abcdefghijklmnopqrstuvwxyz".indexOf(c)
                ] ?? c,
            )
            .join("")
        : (reverse ? decode : encode)(text.value, start, bits);
  } catch {
    output.value = "格式不匹配，请确认转换类型和末尾数字。";
  }
}
const counts = computed(() => frequency(text.value));
</script>
<template>
  <textarea
    v-if="id === 'text' || id === 'words'"
    v-model="text"
    maxlength="10000"
    aria-label="输入文字"
  ></textarea>
  <template v-if="id === 'text'"
    ><div class="row">
      <button
        v-for="m of ['翻转', '卦象', '汉字']"
        :class="{ on: m === mode }"
        @click="
          mode = m;
          output = '';
        "
      >
        {{ m }}
      </button>
    </div>
    <p class="hint">自定义趣味编码，仅限本工具互转，不用于保密。</p>
    <div class="row">
      <button class="btn" @click="convert()">转换</button
      ><button v-if="mode !== '翻转'" @click="convert(true)">还原</button
      ><button
        :disabled="!output"
        @click="
          text = output;
          output = '';
        "
      >
        结果移到输入框
      </button>
    </div>
    <div class="panel" v-if="output">{{ output }}</div></template
  >
  <template v-else-if="id === 'words'"
    ><p>仅在本机分词，显示前 30 个高频词</p>
    <div class="panel">
      <span
        v-for="([w, n], i) of counts"
        :style="{
          fontSize: 15 + (n / counts[0][1]) * 30 + 'px',
          color: ['#177568', '#b44835', '#555899'][i % 3],
        }"
        >{{ w }}<sup>{{ n }}</sup>
      </span>
    </div></template
  >
  <Studio v-else :poster="id === 'poster'" />
</template>
