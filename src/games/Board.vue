<script setup lang="ts">
import { computed, ref, onUnmounted, shallowRef } from "vue";
import { Chess } from "chess.js";
import { shuffle } from "../core";
defineProps<{ id: string }>();
const deck = () =>
  shuffle(
    ["♠", "♥", "♣", "♦"].flatMap((s) =>
      ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"].map(
        (n) => s + n,
      ),
    ),
  );
const cards = ref(deck()),
  history = ref<string[]>([]);
const pairs = () =>
  shuffle(
    ["🍇", "🥝", "🍒", "🍊", "🍓", "🍋", "🥥", "🍍"].flatMap((x) => [x, x]),
  );
const tiles = ref(pairs()),
  opened = ref<number[]>([]),
  found = ref<number[]>([]),
  moves = ref(0);
let timer: number;
function flip(i: number) {
  if (
    opened.value.length >= 2 ||
    opened.value.includes(i) ||
    found.value.includes(i)
  )
    return;
  opened.value.push(i);
  if (opened.value.length === 2) {
    moves.value++;
    if (tiles.value[i] === tiles.value[opened.value[0]]) {
      found.value.push(...opened.value);
      opened.value = [];
    } else timer = window.setTimeout(() => (opened.value = []), 750);
  }
}
function restart() {
  clearTimeout(timer);
  tiles.value = pairs();
  opened.value = [];
  found.value = [];
  moves.value = 0;
}
onUnmounted(() => clearTimeout(timer));
const chess = new Chess(),
  board = shallowRef(chess.board().flat()),
  selected = ref(""),
  targets = ref<string[]>([]),
  promotion = ref("q"),
  notice = ref("白方先行");
const symbols: Record<string, string> = {
  k: "♚",
  q: "♛",
  n: "♞",
  p: "♟",
  r: "♜",
  b: "♝",
};
function refresh() {
  board.value = chess.board().flat();
  selected.value = "";
  targets.value = [];
  const side = chess.turn() === "w" ? "白" : "黑";
  notice.value = chess.isCheckmate()
    ? side + "方被将死"
    : chess.isDraw()
      ? "和棋"
      : side + "方走棋" + (chess.inCheck() ? " · 将军" : "");
}
function click(i: number) {
  if (chess.isGameOver()) return;
  const square = (String.fromCharCode(97 + (i % 8)) +
    (8 - Math.floor(i / 8))) as import("chess.js").Square;
  if (targets.value.includes(square)) {
    chess.move({
      from: selected.value,
      to: square,
      promotion: promotion.value,
    });
    refresh();
  } else if (board.value[i]?.color === chess.turn()) {
    selected.value = square;
    targets.value = chess.moves({ square, verbose: true }).map((x) => x.to);
  } else refresh();
}
const spots = computed(() =>
  board.value.map((piece, i) => ({
    piece,
    sq: String.fromCharCode(97 + (i % 8)) + (8 - Math.floor(i / 8)),
  })),
);
</script>
<template>
  <template v-if="id === 'poker'"
    ><p>一副 52 张 · 剩余 {{ cards.length }} 张</p>
    <div
      class="card"
      :style="{ color: /[♥♦]/.test(history[0]) ? '#cf4b4b' : '' }"
    >
      {{ history[0] || "♠" }}
    </div>
    <div class="row">
      <button
        class="btn"
        :disabled="!cards.length"
        @click="history.unshift(cards.pop()!)"
      >
        抽一张</button
      ><button
        @click="
          cards = deck();
          history = [];
        "
      >
        重新洗牌
      </button>
    </div>
    <p>已抽出 {{ history.join(" ") }}</p></template
  >
  <template v-else-if="id === 'memory'"
    ><p>
      {{ found.length === 16 ? "全部配对成功！" : "找出 8 对水果" }} ·
      {{ moves }} 步
    </p>
    <div class="board mem">
      <button
        v-for="(x, i) in tiles"
        class="tile"
        :class="{ matched: found.includes(i) }"
        :aria-label="'第' + (i + 1) + '张牌'"
        @click="flip(i)"
      >
        {{ opened.includes(i) || found.includes(i) ? x : "?" }}
      </button>
    </div>
    <button class="btn" @click="restart">重新开始</button></template
  >
  <template v-else
    ><p>{{ notice }} · 点击棋子，再选择落点</p>
    <div class="board chess">
      <button
        v-for="({ piece, sq }, i) of spots"
        :aria-label="sq"
        class="tile"
        :class="{
          dark: (i + Math.floor(i / 8)) % 2,
          marked: selected === sq,
          legal: targets.includes(sq),
          white: piece?.color === 'w',
        }"
        @click="click(i)"
      >
        {{ piece ? symbols[piece.type] : "" }}
      </button>
    </div>
    <div class="row">
      <select aria-label="升变" v-model="promotion">
        <option value="q">升变为后</option>
        <option value="r">升变为车</option>
        <option value="b">升变为象</option>
        <option value="n">升变为马</option></select
      ><button
        @click="
          chess.undo();
          refresh();
        "
      >
        悔棋</button
      ><button
        class="btn"
        @click="
          chess.reset();
          refresh();
        "
      >
        新对局
      </button>
    </div></template
  >
</template>
<style scoped>
.card {
  width: 146px;
  height: 208px;
  border-radius: 14px;
  background: white;
  border: 3px solid #234;
  box-shadow: 5px 5px #234;
  display: grid;
  place-items: center;
  margin: 25px auto;
  font-size: 48px;
}
.board {
  display: grid;
  max-width: 438px;
  margin: 16px auto;
  grid-template-columns: repeat(8, 1fr);
  border: 2px solid #203236;
  border-radius: 12px;
  overflow: hidden;
}
.tile {
  aspect-ratio: 1;
  min-width: 0;
  font-size: clamp(21px, 7.6vw, 42px);
  font-family: "Segoe UI Symbol", "DejaVu Sans", sans-serif;
  font-weight: 400;
  line-height: 1;
  background: #fff2ce;
  color: #132631;
}
.dark {
  background: #69a28e;
}
.white {
  color: white;
  -webkit-text-stroke: 1.3px #26343b;
}
.legal {
  box-shadow: inset 0 0 0 4px #f58c2e;
}
.marked {
  background: #ecd344;
}
.mem {
  grid-template-columns: repeat(4, 1fr);
  gap: 7px;
  border: none;
  max-width: 355px;
}
.mem button {
  border-radius: 12px;
  background: #7662aa;
  color: white;
}
.mem .matched {
  background: #c6efd5;
}
</style>
