<script setup lang="ts">
import { computed, ref, watch, onUnmounted } from "vue";
import { dateKey, load, save } from "../core";
import { fresh, cast, items, find, count, rods, food, imageFor } from "../fish";
import Original from "../Original.vue";
const s = ref(load("mcfish-v1", fresh()));
if (s.value.date !== dateKey()) {
  s.value.date = dateKey();
  s.value.used = 0;
}
watch(s, (v) => save("mcfish-v1", v), { deep: true });
const bag = computed(() => items.filter((x) => has(x.名称)));
const has = (name: string) => count(s.value, name);
const max = computed(() => find(s.value.rod).耐久上限!);
const busy = ref(false),
  note = ref(""),
  results = ref<Record<string, number>>({}),
  show = ref(false);
const price = (name: string) =>
  Math.max(
    0,
    Math.floor((find(name).价格 || 0) * 0.8 * (1 - 0.1 * has("宝藏诅咒"))),
  );
let timer: number;
function fish(n: number) {
  if (busy.value) return;
  busy.value = true;
  results.value = {};
  note.value = "等待上钩…";
  timer = window.setTimeout(
    () => {
      const a = s.value;
      results.value = cast(a, n);
      note.value = Object.keys(results.value).length
        ? "本次收获"
        : a.used >= 50
          ? "今天已经钓了 50 次，明天再来"
          : a.pet
            ? "每次需要 3 条鱼"
            : "鱼竿已损坏，换竿或购买木竿";
      busy.value = false;
    },
    1200 / (1 + s.value.lure),
  );
}
onUnmounted(() => clearTimeout(timer));
function sell(name: string) {
  const a = s.value;
  if (!has(name) || !price(name) || (name === "美西螈" && a.pet)) return;
  const qty = has(name),
    money = qty * price(name);
  a.coins += money;
  a.bag[name] = 0;
  note.value = "卖出 " + name + " × " + qty + "，收入 " + money + " 金币";
}
function equip(name: string) {
  const a = s.value;
  if (!has(name)) return;
  a.bag[name]--;
  a.rod = name;
  a.life = find(name).耐久上限!;
  a.lure = a.luck = 0;
  a.pet = false;
  note.value = "已装备 " + name;
}
function make(i: number) {
  const name = rods[i - 1].名称,
    next = rods[i].名称;
  if (has(name) < 3) return;
  s.value.bag[name] -= 3;
  if (Math.random() < 0.9) {
    s.value.bag[next] = has(next) + 1;
    note.value = "合成成功 · " + next;
  } else note.value = "合成失败，材料已消耗";
}
function buy() {
  const a = s.value;
  if (a.coins >= 100) a.coins -= 100;
  else if (a.life || bag.value.some((x) => x.类型 === "pole")) return;
  a.bag.木竿 = has("木竿") + 1;
  equip("木竿");
}
</script>
<template>
  <p>
    今日 {{ s.used }} / 50 竿 · 金币 {{ s.coins }} · 图鉴 {{ s.seen.length }} /
    {{ items.length }}
  </p>
  <div class="panel">
    <div class="row">
      <Original
        class="tool"
        :path="imageFor(s.pet ? '美西螈' : s.rod)"
        alt="装备"
        ><span class="large">🎣</span></Original
      >
      <div>
        <strong>{{ s.pet ? "美西螈" : s.rod }}</strong>
        <p v-if="!s.pet">
          耐久 {{ s.life }} / {{ max }} · 诱钓 {{ s.lure }} · 眷顾 {{ s.luck }}
        </p>
        <p v-else>余粮 {{ food(s) }} 条 · 五倍收获</p>
      </div>
    </div>
    <div class="row">
      <button v-for="n in [1, 10, 50]" :disabled="busy" @click="fish(n)">
        {{ n === 1 ? "钓鱼" : n + " 连钓" }}
      </button>
    </div>
    <p role="status">{{ note || "基础上钩率 60%，连钓按剩余耐久结算。" }}</p>
    <div class="row">
      <span v-for="(n, name) in results"
        ><Original
          v-if="name !== '赛博空气'"
          class="loot"
          :path="imageFor(String(name))"
          :alt="String(name)"
        />{{ name }} × {{ n }}</span
      >
    </div>
  </div>
  <fieldset :disabled="busy">
    <div class="row">
      <button
        v-if="!s.life"
        @click="buy"
        :disabled="s.coins < 100 && bag.some((x) => x.类型 === 'pole')"
      >
        {{ s.coins >= 100 ? "购买木竿 · 100" : "领取救济木竿" }}
      </button>
      <button v-if="has('美西螈')" @click="s.pet = !s.pet">
        {{ s.pet ? "切换鱼竿" : "装备美西螈" }}
      </button>
      <button @click="show = !show">
        {{ show ? "查看背包" : "全部图鉴" }}
      </button>
    </div>
    <details>
      <summary>合成工坊 · 成功率 90%</summary>
      <div class="row">
        <button
          v-for="(x, i) in rods.slice(1)"
          :disabled="has(rods[i].名称) < 3"
          @click="make(i + 1)"
        >
          3 × {{ rods[i].名称 }} → {{ x.名称 }}
        </button>
      </div>
      <p>
        换竿会丢弃当前装备和附魔。每 75 竿赠净化书。三叉戟一次结算三份收获。
      </p>
    </details>
    <h3>{{ show ? "物品图鉴" : "钓鱼背包" }}</h3>
    <p>卖出整组，扣除 20% 手续费，每层诅咒再减 10%。</p>
    <div class="bag">
      <div v-for="x in show ? items : bag" class="panel">
        <Original class="loot" :path="imageFor(x.名称)" :alt="x.名称" /><b
          >{{ x.名称 }} × {{ has(x.名称) }}</b
        >
        <p>基价 {{ x.价格 ?? "不可交易" }}</p>
        <template v-if="has(x.名称)">
          <button v-if="x.类型 === 'pole'" @click="equip(x.名称)">
            替换装备
          </button>
          <button
            v-if="x.名称 === s.rod && s.life < max"
            @click="
              s.bag[x.名称]--;
              s.life = max;
            "
          >
            修复
          </button>
          <button
            v-if="x.名称 === '诱钓' && s.lure < 3"
            @click="
              s.lure++;
              s.bag[x.名称]--;
            "
          >
            附魔诱钓
          </button>
          <button
            v-if="x.名称 === '海之眷顾' && s.luck < 3"
            @click="
              s.luck++;
              s.bag[x.名称]--;
            "
          >
            附魔眷顾
          </button>
          <button
            v-if="x.名称 === '净化书' && has('宝藏诅咒')"
            @click="
              s.bag.净化书--;
              s.bag.宝藏诅咒--;
            "
          >
            净化
          </button>
          <button
            v-if="price(x.名称) && !(x.名称 === '美西螈' && s.pet)"
            @click="sell(x.名称)"
          >
            卖出 · {{ price(x.名称) * has(x.名称) }}
          </button></template
        >
      </div>
    </div>
  </fieldset>
</template>
<style scoped>
fieldset {
  border: 0;
  padding: 0;
  min-width: 0;
}
.tool {
  width: 68px;
  margin: 0;
}
.loot {
  width: 48px;
  height: 48px;
}
.bag {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(122px, 1fr));
  gap: 8px;
}
.bag .panel {
  margin: 0;
  padding: 10px;
}
.bag button {
  margin: 3px;
  font-size: 13px;
}
</style>
