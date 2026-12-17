<script setup lang="ts">
import { ref, computed } from "vue";
import { load, save } from "../core";
import { pool, ten, picture } from "../wish";
import { connected } from "../material";
import Original from "../Original.vue";
const s = ref(
  load("wish", {
    round: 0,
    owned: {} as Record<string, number>,
    last: [] as string[],
    gold: false,
  }),
);
const book = ref(false),
  filter = ref("全部"),
  gold = ref(s.value.gold);
const cards = computed(() =>
  book.value
    ? pool.filter(
        (c) => filter.value === "全部" || (filter.value === "角色") === c.role,
      )
    : s.value.last.map((x) => pool.find((c) => c.path === x)!).filter(Boolean),
);
function draw() {
  const hand = ten(s.value.round, gold.value);
  if (!gold.value) s.value.round++;
  s.value.gold = gold.value;
  s.value.last = hand.map((c) => c.path);
  for (const x of hand)
    s.value.owned[x.path] = (s.value.owned[x.path] || 0) + 1;
  save("wish", s.value);
  book.value = false;
}
</script>
<template>
  <p>
    免费模拟 · 已收集 {{ Object.keys(s.owned).length }} / {{ pool.length }} ·
    普通十连 {{ s.round }} 次
  </p>
  <div class="row">
    <button :class="{ on: !gold }" @click="gold = false">普通卡池</button
    ><button :class="{ on: gold }" @click="gold = true">五星卡池</button>
  </div>
  <p class="hint">
    {{
      gold
        ? "全部五星，不占普通池次数"
        : s.round % 9 === 0
          ? "下一次十连保底五星"
          : "再抽 " + (10 - (s.round % 9)) + " 次十连触发五星保底"
    }}
    <template v-if="!connected"> · 连接素材可看原图</template>
  </p>
  <div class="row">
    <button class="btn" @click="draw">原神十连</button
    ><button @click="book = !book">{{ book ? "上次结果" : "收藏图鉴" }}</button>
  </div>
  <div v-if="book" class="row">
    <button
      v-for="t in ['全部', '角色', '武器']"
      :class="{ on: t === filter }"
      @click="filter = t"
    >
      {{ t }}
    </button>
  </div>
  <div class="hand" :class="{ illustrated: connected }" v-if="cards.length">
    <div
      v-for="(x, i) of cards"
      :key="i + x.path"
      :class="['star' + x.stars, { missing: book && !s.owned[x.path] }]"
    >
      <Original
        v-if="!book || s.owned[x.path]"
        :alt="x.name"
        :path="picture(x.path)"
        ><span>{{ x.role ? "✧" : "⚔" }}</span></Original
      ><span v-else>？</span> <b>{{ x.name }}</b><small>{{
        "★".repeat(x.stars)
      }}</small
      ><small v-if="book">× {{ s.owned[x.path] || 0 }}</small>
    </div>
  </div>
  <details>
    <summary>卡池规则</summary>
    <p>
      沿用插件卡池。普通池每张三星 80.1%、四星 17%、五星
      2.9%。首次和此后每隔九次普通十连保证至少一个五星。若没有四星且存在三星，将一个三星换为四星。五星池角色与武器各半。仅供娱乐。
    </p>
  </details>
</template>
<style scoped>
.hand {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
}
.hand div {
  display: flex;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  padding: 9px 2px;
  border-radius: 13px;
  color: #312946;
  overflow-wrap: anywhere;
}
.hand span {
  font-size: 34px;
}
.hand small {
  font-size: 11px;
}
.hand b {
  font-size: 14px;
}
.hand :deep(img) {
  height: clamp(144px, 38vw, 242px);
  width: min(100%, 96px);
  object-fit: cover;
  margin: 0 auto 5px;
}
.star5 {
  background: linear-gradient(#ffca79, #ffedc9);
}
.star4 {
  background: linear-gradient(#c6a1fa, #f5e6ff);
}
.star3 {
  background: linear-gradient(#a1cffa, #e4f2ff);
}
.missing {
  opacity: 0.62;
}
details {
  margin: 20px auto;
}
summary {
  cursor: pointer;
}
@media (max-width: 540px) {
  .hand {
    gap: 4px;
  }
  .hand :deep(img) {
    height: 158px;
  }
  .hand b {
    font-size: 12px;
    line-height: 1.45;
    display: grid;
    place-items: center;
    min-height: 3em;
  }
  .hand small {
    font-size: 9px;
  }
  .hand div {
    justify-content: flex-start;
    padding: 5px 1px;
  }
  .hand.illustrated .missing span {
    font-size: 24px;
  }
  .hand.illustrated .missing {
    justify-content: center;
    min-height: 95px;
  }
}
</style>
