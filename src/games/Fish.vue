<script setup lang="ts">
import { ref, computed, watch, onUnmounted, nextTick } from "vue";
import { load, save } from "../core";
import {
  restore,
  find,
  count,
  items,
  food,
  maxLife,
  odds,
  cast,
  repair,
  equip,
  craft,
  cleanse,
  trade,
  limit,
  rate,
  quote,
  recycle,
  enchant,
  resetDay,
  rescue,
  imageFor,
  rods,
  type Gear,
  type State,
} from "../fish";
import Original from "../Original.vue";
const icons: Record<string, string> = {
  三叉戟: "🔱",
  鳕鱼: "🐟",
  鲑鱼: "🐟",
  热带鱼: "🐠",
  河豚: "🐡",
  鹦鹉螺: "🐚",
  墨鱼: "🦑",
  海草: "🌿",
  木棍: "🪵",
  帽子: "🎩",
  鞋子: "🥾",
  瓶子: "🍾",
  绊线钩: "🪝",
  骨头: "🦴",
  皮革: "👜",
  腐肉: "🥩",
  碗: "🥣",
  海豚: "🐬",
  唱片: "💿",
  美西螈: "🦎",
};
const icon = (name: string) =>
  icons[name] ?? (name.endsWith("竿") ? "🎣" : "📕");
const key = "mcfish-v1",
  s = ref(restore(load<Partial<State>>(key, {}))),
  notice = ref(""),
  failed = ref(false);
watch(s, (v) => (failed.value = !save(key, v)), {
  deep: true,
  immediate: true,
});
const has = (name: string) => count(s.value, name);
const busy = ref(false),
  results = ref<Record<string, number>>({}),
  n = ref(5),
  tab = ref("背包");
const tick = setInterval(() => resetDay(s.value), 15000);
let timer: number;
onUnmounted(() => {
  clearTimeout(timer);
  clearInterval(tick);
});
const max = computed(() => maxLife(s.value.rod));
const chance = computed(() => odds(s.value));
const bag = computed(() => items.filter((x) => has(x.名称) > 0));
const stock = computed(() => items.filter((x) => s.value.stock[x.名称] > 0));
const cards = computed(() =>
  tab.value === "图鉴" ? items : tab.value === "商店" ? stock.value : bag.value,
);
const selected = ref(""),
  qty = ref(1),
  record = ref(false),
  spare = ref(0);
const buying = computed(() => tab.value === "商店");
const pole = computed(
  () => !buying.value && find(selected.value)?.类型 === "pole",
);
const matching = computed(() =>
  s.value.spares.filter((p) => p.rod === selected.value),
);
const part = computed(() =>
  pole.value ? matching.value[spare.value] : undefined,
);
const available = computed(() =>
  selected.value ? limit(s.value, selected.value, buying.value) : 0,
);
const cost = computed(() =>
  selected.value
    ? quote(
        s.value,
        selected.value,
        qty.value,
        buying.value,
        part.value,
        record.value,
      )
    : 0,
);
const useBook = ref(1),
  base = ref(0),
  picked = ref<number[]>([]);
const options = computed(() =>
  s.value.spares.filter((p) => p.rod === rods[base.value].名称),
);
function describe(p: Gear) {
  return (
    p.rod +
    " · 耐久 " +
    p.life +
    " · 修 " +
    p.repairs +
    " · 诱 " +
    p.lure +
    " · 眷 " +
    p.luck
  );
}
function clear() {
  selected.value = "";
  qty.value = 1;
  record.value = false;
  spare.value = 0;
  picked.value = [];
}
watch([tab, base], clear, { flush: "sync" });
watch(qty, () => {
  if (selected.value === "唱片" && has("唱片") <= qty.value)
    record.value = false;
});
const deal = ref<HTMLElement>();
function select(name: string) {
  resetDay(s.value);
  nextTick(() => deal.value?.scrollIntoView({ block: "nearest" }));
  clear();
  selected.value = name;
  notice.value = "";
}
function fish(amount: number) {
  resetDay(s.value);
  if (busy.value || !Number.isSafeInteger(amount) || amount < 1 || amount > 50)
    return;
  if (s.value.used >= 50) {
    notice.value = "今天已经钓了 50 次，明天再来";
    return;
  }
  if (s.value.pet ? food(s.value) < 3 : !s.value.life) {
    notice.value = s.value.pet
      ? "美西螈需要三条鱼，请切回鱼竿"
      : "鱼竿已损坏，请修复、换竿或领取木竿";
    return;
  }
  busy.value = true;
  results.value = {};
  clear();
  notice.value = "等待上钩…";
  timer = window.setTimeout(
    () => {
      const old = s.value.progress,
        casts = s.value.total;
      results.value = cast(s.value, amount);
      const times = s.value.total - casts;
      const books = Math.floor(
        (old + times * (!s.value.pet && s.value.rod === "三叉戟" ? 3 : 1)) / 75,
      );
      notice.value =
        "本次 " + times + " 竿" + (books ? " · 额外获得净化书 × " + books : "");
      busy.value = false;
    },
    1200 / (1 + (s.value.pet ? 0 : s.value.lure)),
  );
}
function exchange() {
  notice.value = trade(
    s.value,
    selected.value,
    qty.value,
    buying.value,
    part.value,
    record.value,
  );
  clear();
}
function forge(all = false) {
  const list = all
    ? options.value.slice(0, Math.floor(options.value.length / 3) * 3)
    : picked.value.map((i) => options.value[i]);
  const result = craft(s.value, list);
  notice.value =
    result < 0
      ? "请选择三根同级竿"
      : "合成 " +
        list.length / 3 +
        " 组，成功 " +
        result +
        " 根" +
        rods[base.value + 1].名称;
  clear();
}
function recycleAll() {
  notice.value = "已出售所有垃圾，金币 +" + recycle(s.value, true);
  clear();
}
function useGear(f: typeof repair) {
  if (!part.value) return;
  const ok = f(s.value, part.value);
  notice.value = ok
    ? f === repair
      ? "已修复 · 耐久 " + s.value.life
      : "已装备" + s.value.rod
    : "当前无法操作";
  clear();
}
function purify() {
  notice.value = cleanse(s.value, useBook.value)
    ? "已消除 " + useBook.value + " 层诅咒"
    : "净化书不足";
  useBook.value = 1;
}
</script>
<template>
  <p>
    今日 {{ s.used }} / 50 竿 · 金币 {{ s.coins }} · 图鉴 {{ s.seen.length }} /
    {{ items.length }}
  </p>
  <p role="alert" v-if="failed">浏览器无法保存，本次进度仅在当前页面有效。</p>
  <div class="panel">
    <div class="row equipment">
      <Original :path="imageFor(s.pet ? '美西螈' : s.rod)" alt="装备"
        ><span class="large">{{
          icon(s.pet ? "美西螈" : s.rod)
        }}</span></Original
      >
      <div>
        <strong>{{ s.pet ? "美西螈" : s.rod }}</strong>
        <p v-if="!s.pet">
          耐久 {{ s.life }} / {{ max }} · 维修 {{ s.repairs }} / 10<br />诱钓
          {{ s.lure }} · 眷顾 {{ s.luck }}
        </p>
        <p v-else>余粮 {{ food(s) }} 条 · 三条鱼换五倍收获</p>
      </div>
    </div>
    <div class="row">
      <button
        v-for="i in [1, 10, 50]"
        :class="{ btn: i === 1 }"
        :disabled="busy"
        @click="fish(i)"
      >
        {{ i === 1 ? "钓鱼" : i + " 连钓" }}
      </button>
      <span class="cast-custom"
        ><select aria-label="连钓次数" v-model.number="n">
          <option v-for="i in 50" :value="i">{{ i }} 竿</option></select
        ><button :disabled="busy" @click="fish(n)">自选连钓</button></span
      >
    </div>
    <p class="hint">
      上钩率 {{ 100 - chance.air }}% · 还差 {{ 75 - s.progress }} 次结算获净化书
      · 按余量收竿
    </p>
    <div v-if="Object.keys(results).length" class="row loot">
      <span v-for="(v, k) of results"
        ><Original v-if="k !== '赛博空气'" :path="imageFor(k)" :alt="k">{{
          icon(k)
        }}</Original
        >{{ k }} × {{ v }}</span
      >
    </div>
  </div>
  <fieldset :disabled="busy">
    <div
      class="row"
      v-if="(!s.pet && !s.life && !s.spares.length) || has('美西螈')"
    >
      <button
        v-if="!s.pet && !s.life && !s.spares.length"
        @click="
          rescue(s);
          notice = '已装备木竿';
        "
      >
        {{ s.coins >= 100 ? "购买木竿 · 100" : "领取救济木竿" }}
      </button>
      <button
        v-if="has('美西螈')"
        @click="
          s.pet = !s.pet;
          clear();
        "
      >
        {{ s.pet ? "切换鱼竿" : "装备美西螈" }}
      </button>
    </div>
    <div class="row sections">
      <button
        v-for="t in ['背包', '商店', '工坊', '图鉴', '规则']"
        :class="{ on: tab === t }"
        @click="
          tab = t;
          notice = '';
        "
      >
        {{ t === "图鉴" ? "全部图鉴" : t }}
      </button>
    </div>
    <p class="notice" role="status" v-if="notice">{{ notice }}</p>
    <template v-if="tab === '工坊'">
      <div class="panel">
        <h3>合成鱼竿</h3>
        <select aria-label="合成配方" v-model.number="base">
          <option v-for="(r, i) of rods.slice(1)" :value="i">
            3 × {{ rods[i].名称 }} → {{ r.名称 }}
          </option>
        </select>
        <p>选择三根材料，成功率 90%。继承平均附魔，失败也会消耗材料。</p>
        <label v-for="(p, i) in options" class="material"
          ><input
            type="checkbox"
            v-model="picked"
            :value="i"
            :disabled="picked.length === 3 && !picked.includes(i)"
          />{{ describe(p) }}</label
        >
        <p v-if="options.length < 3">
          还缺 {{ 3 - options.length }} 根{{
            rods[base].名称
          }}，可以去商店购买。
        </p>
        <div class="row">
          <button :disabled="picked.length !== 3" @click="forge()">
            合成一组</button
          ><button :disabled="options.length < 3" @click="forge(true)">
            全部合成 · {{ Math.floor(options.length / 3) }} 组
          </button>
        </div>
      </div>
      <div class="panel">
        <h3>附魔与净化</h3>
        <p>消耗对应的书，51% 成功，最高三级。</p>
        <div class="row">
          <button
            v-for="k of ['诱钓', '海之眷顾'] as const"
            :disabled="
              !has(k) ||
              s.pet ||
              !s.life ||
              (k === '诱钓' ? s.lure : s.luck) >= 3
            "
            @click="notice = enchant(s, k)"
          >
            附魔{{ k }} × {{ has(k) }}
          </button>
        </div>
        <p>诅咒 {{ has("宝藏诅咒") }} 层 · 净化书 {{ has("净化书") }} 本</p>
        <div class="row" v-if="has('净化书') && has('宝藏诅咒')">
          <select aria-label="净化数量" v-model.number="useBook">
            <option v-for="i in Math.min(has('净化书'), has('宝藏诅咒'))">
              {{ i }}
            </option></select
          ><button @click="purify">净化</button>
        </div>
      </div>
    </template>
    <div v-else-if="tab === '规则'" class="panel instructions">
      <h3>当前装备概率明细</h3>
      <p>
        宝藏 {{ chance.treasure }}% · 鱼竿 {{ chance.pole }}% · 鱼类
        {{ chance.fish }}% · 垃圾 {{ chance.waste }}% · 空竿 {{ chance.air }}%
      </p>
      <details>
        <summary>各物品单次掉落率</summary>
        <p v-for="x in items">
          {{ x.名称 }} ·
          {{
            (
              ((x["概率[0-100)"] || 0) *
                chance[x.类型 as keyof typeof chance]) /
              100
            ).toFixed(2)
          }}%
        </p>
      </details>
      <h3>怎么玩</h3>
      <p>
        每天 50
        竿。先钓鱼，再从背包卖出收获，用金币买材料。每竿消耗一点耐久，三叉戟每竿结算三次。每
        75 次结算赠送一本净化书。
      </p>
      <p>
        背包里点同名备用竿可修复，最多修十次。材料竿提供八成耐久，备用竿超过十根时提供全部，三叉戟直接修满。材料附魔各有一半机会转移。换竿会收回未损坏的旧竿。
      </p>
      <p>
        诱钓缩短等待，眷顾每级把垃圾概率分别转给宝藏、鱼竿、鱼类各一个百分点。持有海豚时空竿变成垃圾。鱼超过
        100
        条或使用美西螈触发增益。美西螈每次吃三条鱼，除竿、美西螈和空竿外，掉落翻五倍。
      </p>
      <p>
        单人商店每天刷新库存与行情。每日买卖鱼竿合计 10 根，另可购买 30
        件物品。每 20 次原价购买获 3 张半价券，自动抵扣。每交易 10
        根竿增加一层诅咒，每层买价加 10%、卖价减 10%。在工坊用净化书解除。
      </p>
    </div>
    <template v-else>
      <p v-if="buying">
        每日刷新 · 竿交易 {{ s.rodDeals }} / 10 · 其他购买 {{ s.bought }} /
        30<br />半价券 {{ s.coupons }} 张 · 半价券进度 {{ s.purchases }} / 20 ·
        诅咒 {{ has("宝藏诅咒") }} 层
      </p>
      <template v-if="tab === '背包'"
        ><p>
          {{
            bag.length
              ? "选择物品卖出或装备，卖价已扣 20% 手续费。"
              : "背包还是空的，先点上方「钓鱼」。"
          }}
        </p>
        <button v-if="recycle(s)" @click="recycleAll">
          出售所有垃圾 · +{{ recycle(s) }}
        </button></template
      >
      <p v-if="tab === '图鉴'">
        已发现 {{ s.seen.length }} / {{ items.length }} · 三叉戟可在工坊合成
      </p>
      <div v-if="selected" ref="deal" class="panel deal">
        <strong
          >{{ selected }} · {{ buying ? "单价" : "基价" }}
          {{
            buying
              ? quote(s, selected, 1, true)
              : find(selected).价格 || "不可交易"
          }}</strong
        >
        <template v-if="pole"
          ><div class="row">
            <select aria-label="选择备用竿" v-model.number="spare">
              <option v-for="(p, i) of matching" :value="i">
                {{ describe(p) }}
              </option>
            </select>
          </div>
          <div class="row">
            <button @click="useGear(equip)">替换装备</button
            ><button
              v-if="selected === s.rod"
              :disabled="s.pet || s.life >= max || s.repairs >= 10"
              @click="useGear(repair)"
            >
              消耗此竿修复
            </button>
          </div></template
        >
        <div class="row" v-if="available">
          <select
            v-if="available > 1"
            aria-label="交易数量"
            v-model.number="qty"
          >
            <option v-for="i in available" :value="i">{{ i }} 件</option>
          </select>
          <label v-if="!buying && has('唱片') > (selected === '唱片' ? qty : 0)"
            ><input type="checkbox" v-model="record" />消耗唱片，卖价翻倍</label
          >
          <button
            class="btn"
            :disabled="!cost || (buying && s.coins < cost)"
            @click="exchange"
          >
            {{ buying ? "确认购买" : "确认卖出" }} · {{ cost }} 金币
          </button>
        </div>
        <p v-if="!available">
          暂无交易额度或不满足条件。净化书仅可按诅咒缺口购买。
        </p>
        <p v-else-if="buying && s.coins < cost">金币不足</p>
        <button @click="clear">取消</button>
      </div>
      <div class="bag">
        <div
          v-for="x of cards"
          class="panel"
          :class="{ chosen: x.名称 === selected }"
          :key="x.名称"
        >
          <Original :path="imageFor(x.名称)" :alt="x.名称"
            ><span class="symbol">{{ icon(x.名称) }}</span></Original
          >
          <b>{{ x.名称 }}</b>
          <p v-if="tab === '图鉴'">
            {{ s.seen.includes(x.名称) ? "已发现" : "未发现" }} · 基价
            {{ x.价格 ?? "—" }}
          </p>
          <template v-else
            ><p>
              {{ buying ? "库存" : "持有" }}
              {{ buying ? s.stock[x.名称] : has(x.名称) }} · 行情
              {{ rate(s, x.名称) }}%
            </p>
            <button
              v-if="x.价格"
              :aria-label="(buying ? '购买' : '查看') + x.名称"
              @click="select(x.名称)"
            >
              {{
                buying
                  ? "买 · " + quote(s, x.名称, 1, true)
                  : x.类型 === "pole"
                    ? "装备 / 卖出"
                    : "卖 · " + quote(s, x.名称, 1, false)
              }}
            </button>
            <button v-else @click="tab = '工坊'">去净化</button></template
          >
        </div>
      </div>
    </template>
  </fieldset>
</template>
<style scoped>
.cast-custom {
  display: inline-flex;
  gap: inherit;
}
fieldset {
  border: 0;
  padding: 0;
  min-width: 0;
  margin: 0;
}
.bag {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(136px, 45%), 1fr));
  gap: 9px;
  margin: 14px 0;
}
.bag .panel {
  margin: 0;
  padding: 12px 5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
}
.bag .chosen {
  outline: 2px solid var(--accent);
}
.bag p {
  font-size: 12px;
  margin: 3px;
}
.game .bag button:not(.btn):not(.tile) {
  padding: 8px 9px;
  font-size: 14px;
}
.bag :deep(img),
.equipment :deep(img) {
  height: 56px;
  width: 65px;
  object-fit: contain;
  margin: 0;
}
.loot span {
  font-size: 14px;
}
.loot :deep(img) {
  height: 32px;
  width: 38px;
}
.game .notice {
  font-weight: bold;
  color: var(--accent);
  background: var(--wash);
  border-radius: 14px;
  padding: 10px;
}
.instructions {
  text-align: left;
  line-height: 1.8;
}
.instructions summary {
  cursor: pointer;
}
.material {
  display: block;
  text-align: left;
  margin: 8px auto;
  font-size: 14px;
}
.game .sections button:not(.btn):not(.tile) {
  padding: 10px 8px;
}
.game .sections {
  gap: 4px;
}
.game .equipment {
  margin-top: 0;
}
.bag .symbol {
  font-size: 33px;
}
@media (max-width: 450px) {
  .game .sections button:not(.btn):not(.tile) {
    padding: 9px 5px;
    font-size: 14px;
  }
  .game .equipment p {
    font-size: 14px;
  }
}
</style>
