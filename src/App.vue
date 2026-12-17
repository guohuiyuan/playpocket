<script setup lang="ts">
import {
  computed,
  ref,
  defineAsyncComponent,
  onMounted,
  onUnmounted,
  watch,
  nextTick,
} from "vue";
import {
  Heart,
  Search,
  Settings2,
  Gamepad2,
  Dices,
  ArrowLeft,
  X,
  Star,
  Play,
  Check,
  Sun,
  Moon,
  House,
  History,
  Flower2,
  ChevronRight,
  Sparkles,
} from "lucide-vue-next";
import {
  groups,
  resolveItems,
  load,
  save,
  pick,
  type Config,
  type Item,
} from "./core";
import Pack from "./Pack.vue";
import { mount, connected, connect } from "./material";
import Art from "./Art.vue";
import Wave from "./koharu/Wave.vue";
const restricted =
  import.meta.env.MODE === "bilibili" || import.meta.env.MODE === "douyin";
if (
  !restricted &&
  ["localhost", "127.0.0.1"].includes(location.hostname) &&
  new URLSearchParams(location.search).has("local")
)
  mount();
if (!restricted && location.hostname === "guohuiyuan.github.io") connect();
const modules =
  import.meta.env.MODE === "bilibili" || import.meta.env.MODE === "douyin"
    ? import.meta.glob([
        "./games/*.vue",
        "!./games/Tools.vue",
        "!./games/Library.vue",
        "!./games/Essay.vue",
        "!./games/Curse.vue",
        "!./games/DailyWife.vue",
        "!./games/Wish.vue",
        "!./games/Pig.vue",
        "!./games/Posts.vue",
        "!./games/Cards.vue",
        "!./games/Reborn.vue",
        "!./games/Symbols.vue",
      ])
    : import.meta.glob("./games/*.vue");
const pages = Object.fromEntries(
  Object.entries(modules).map(([k, v]) => [
    k.split("/").pop()!.split(".")[0],
    defineAsyncComponent(v as () => Promise<any>),
  ]),
);
const config = ref<Config>({ enabled: [] }),
  ready = ref(false),
  error = ref(""),
  query = ref(""),
  settings = ref<HTMLDialogElement>();
const route = ref(location.hash.slice(1)),
  fav = ref(load<string[]>("fav", [])),
  hidden = ref(load<string[]>("hidden", [])),
  recent = ref(load<string[]>("recent", []));
const available = (items: Item[]) =>
  items.filter(
    (x) =>
      !!pages[x.component] &&
      (x.component !== "Library" ||
        (!restricted && (x.id === "cpstory" || connected.value))),
  );
const all = computed(() => available(resolveItems(config.value))),
  visible = computed(() => available(resolveItems(config.value, hidden.value)));
const current = computed(() => visible.value.find((x) => x.id === route.value));
const feature = computed(
  () =>
    visible.value.find((x) => x.id === config.value.featured) ??
    visible.value[0],
);
function ordered(ids: string[]) {
  return [...new Set(ids)].flatMap((id) =>
    visible.value.filter((x) => x.id === id),
  );
}
const picks = computed(() => ordered(config.value.picks ?? []));
const historyItems = computed(() => ordered(recent.value).slice(0, 4));
const filter = ref(-2),
  homeTab = computed(() => (picks.value.length ? -2 : 0));
const isHome = computed(
  () => filter.value === -2 && !query.value && picks.value.length > 0,
);
const filtered = computed(() => {
  if (query.value)
    return visible.value.filter((x) =>
      [x.name, x.desc, x.id]
        .join(" ")
        .toLowerCase()
        .includes(query.value.trim().toLowerCase()),
    );
  if (isHome.value) return picks.value;
  if (filter.value === -3) return historyItems.value;
  if (filter.value === -1) return ordered(fav.value);
  return visible.value.filter(
    (x) => filter.value <= 0 || x.group === filter.value,
  );
});
const tabs = computed(() => [
  ...(picks.value.length ? [{ n: -2, name: "精选" }] : []),
  ...(historyItems.value.length ? [{ n: -3, name: "最近玩过" }] : []),
  ...groups
    .map((name, n) => ({ name, n }))
    .filter((t) => !t.n || visible.value.some((x) => x.group === t.n)),
]);
const dark = ref(load("dark", false)),
  motion = ref(load("motion", true));
const root = document.documentElement;
watch(dark, (d) => root.classList.toggle("dark", d), { immediate: true });
watch(
  motion,
  (v) => {
    root.classList.toggle("motion-off", !v);
    save("motion", v);
  },
  { immediate: true },
);
function toggleTheme(event: MouseEvent) {
  const apply = async () => {
    dark.value = !dark.value;
    save("dark", dark.value);
    await nextTick();
  };
  if (
    !document.startViewTransition ||
    !motion.value ||
    matchMedia("(prefers-reduced-motion:reduce)").matches
  )
    return apply();
  root.style.setProperty("--theme-x", event.clientX + "px");
  root.style.setProperty("--theme-y", event.clientY + "px");
  root.classList.add("theme-transition");
  document
    .startViewTransition(apply)
    .finished.finally(() => root.classList.remove("theme-transition"));
}
const change = () => {
  route.value = location.hash.slice(1);
};
function go(id = "") {
  if (id) location.hash = id;
  else {
    history.replaceState(null, "", location.pathname + location.search);
    change();
  }
}
function tab(n: number) {
  query.value = "";
  filter.value = n;
}
async function home(n: number) {
  go();
  tab(n);
  await nextTick();
  window.scrollTo(0, 0);
}
let lastY = 0;
watch(current, async (item, old) => {
  if (!old && item) lastY = scrollY;
  if (item) {
    recent.value = [
      item.id,
      ...recent.value.filter((x) => x !== item.id),
    ].slice(0, 8);
    save("recent", recent.value);
  }
  document.title = (item ? item.name + " · " : "") + "玩点啥 · PlayPocket";
  await nextTick();
  window.scrollTo(0, item ? 0 : lastY);
});
function toggle(list: "fav" | "hidden", id: string) {
  const target = list === "fav" ? fav : hidden;
  target.value = target.value.includes(id)
    ? target.value.filter((x) => x !== id)
    : [id, ...target.value];
  if (!save(list, target.value)) error.value = "当前环境仅在本次页面中保存偏好";
  if (filter.value > 0 && !tabs.value.some((t) => t.n === filter.value))
    tab(homeTab.value);
}
function random() {
  const pool =
    isHome.value && feature.value
      ? [...new Set([feature.value, ...picks.value])]
      : filtered.value;
  if (pool.length) go(pick(pool).id);
}
function reset() {
  hidden.value = [];
  save("hidden", []);
  tab(0);
}
const isFav = (item: Item) => fav.value.includes(item.id);
onMounted(async () => {
  window.addEventListener("hashchange", change);
  try {
    const r = await fetch("./plugins.json", { cache: "no-store" });
    if (!r.ok) throw Error();
    const data = await r.json();
    resolveItems(data);
    config.value = data;
    filter.value = homeTab.value;
  } catch {
    error.value = "插件配置读取失败，请刷新页面";
    config.value = { enabled: [] };
  }
  ready.value = true;
});
onUnmounted(() => window.removeEventListener("hashchange", change));
</script>
<template>
  <header id="site-header" :class="{ compact: current }">
    <div class="bar wrap">
      <button class="brand" aria-label="PlayPocket 首页" @click="home(homeTab)">
        <Gamepad2 :size="31" />PlayPocket
      </button>
      <div class="right">
        <button class="home" @click="home(homeTab)">
          <House :size="18" />首页
        </button>
        <button
          aria-label="我的收藏"
          :class="{ active: filter === -1 && !current }"
          @click="home(filter === -1 && !current ? homeTab : -1)"
        >
          <Heart :size="19" :fill="filter === -1 ? '#ff9ebd' : 'none'" /><span
            >我的收藏</span
          >
        </button>
        <i></i>
        <button
          :aria-label="dark ? '切换浅色' : '切换深色'"
          @click="toggleTheme"
        >
          <Sun v-if="dark" :size="21" /><Moon v-else :size="20" />
        </button>
        <button aria-label="插件管理" @click="settings?.showModal()">
          <Settings2 :size="21" />
        </button>
      </div>
    </div>
  </header>
  <template v-if="!current">
    <div class="banner">
      <picture
        ><source media="(max-width:650px)" srcset="/spring-mobile.webp" />
        <img fetchpriority="high" src="/spring.webp" alt="樱花树下的春日"
      /></picture>
      <div class="cover-scrim"></div>
      <div aria-hidden="true" class="petals" v-if="motion">
        <i
          v-for="n in 16"
          :style="{
            '--x': ((n * 37) % 100) + '%',
            animationDelay: -(n * 2.4) + 's',
            animationDuration: 7 + (n % 7) + 's',
          }"
        ></i>
      </div>
      <div class="cover-copy">
        <h1>{{ filter === -1 && !query ? "我的收藏" : "玩点啥" }}</h1>
        <button
          v-if="ready"
          class="random"
          @click="random"
          :disabled="!filtered.length"
        >
          <Dices :size="19" /> 随机玩一局
        </button>
      </div>
      <Wave /></div
  ></template>
  <main class="wrap" v-if="ready">
    <p v-if="error" role="alert">{{ error }}</p>
    <template v-if="current">
      <div class="gamebar">
        <button @click="go()"><ArrowLeft :size="18" />返回首页</button>
        <strong class="short-title" aria-hidden="true">{{
          current.name
        }}</strong>
        <button @click="toggle('fav', current.id)">
          <Heart :size="18" :fill="isFav(current) ? '#ff82a1' : 'none'" />{{
            isFav(current) ? "已收藏" : "收藏"
          }}
        </button>
      </div>
      <section class="game" :style="{ '--tint': current.bg }">
        <h1>{{ current.name }}</h1>
        <Pack
          v-if="
            !restricted &&
            !connected &&
            [
              'pig',
              'genshin',
              'mcfish',
              'tarot',
              'today',
              'poker',
              'anotherfortune',
            ].includes(current.id)
          "
        />
        <component
          :is="pages[current.component]"
          :key="current.id"
          :id="current.id"
          :restricted="restricted"
        />
      </section>
    </template>
    <div class="shelf" v-else>
      <aside>
        <section class="hero box" v-if="feature && filter !== -1 && !query">
          <div class="scene" :style="{ background: feature.bg }">
            <img
              v-if="feature.id === 'mcfish'"
              class="lake"
              src="/pixel-lake.svg"
              alt="像素湖面上跃起的金鱼和浮漂"
            /><img
              v-else-if="feature.id === 'fishing'"
              class="lake"
              src="/lake.svg"
              alt="小猫钓鱼"
            /><Art v-else :id="feature.id" />
            <span class="ribbon"
              ><Star :size="14" fill="currentColor" />站长推荐</span
            >
          </div>
          <div class="caption">
            <div class="row">
              <h1>{{ feature.name }}</h1>
              <button
                class="heart"
                :aria-label="isFav(feature) ? '移除推荐收藏' : '收藏推荐玩法'"
                @click="toggle('fav', feature.id)"
              >
                <Heart :size="19" :fill="isFav(feature) ? '#f789ac' : 'none'" />
              </button>
            </div>
            <p>{{ feature.desc }}</p>
            <button class="btn" @click="go(feature.id)">
              <Play :size="16" fill="currentColor" />开始玩
            </button>
          </div>
        </section>
        <section v-if="historyItems.length" class="history box">
          <h2><History :size="18" />最近玩过</h2>
          <button
            v-for="x of historyItems"
            :aria-label="'再玩' + x.name"
            @click="go(x.id)"
          >
            <div :style="{ background: x.bg }"><Art :id="x.id" /></div>
            {{ x.name }}<ChevronRight :size="15" />
          </button>
        </section>
      </aside>
      <section class="library">
        <div class="toolbar">
          <nav aria-label="分类">
            <button
              v-for="t of tabs"
              :key="t.n"
              :aria-pressed="
                !query &&
                (filter === t.n || (filter === -2 && !picks.length && !t.n))
              "
              @click="tab(t.n)"
            >
              <Sparkles v-if="t.n === -2" :size="16" />{{ t.name }}
            </button>
          </nav>
          <label v-if="!restricted"
            ><Search :size="16" /><input
              type="search"
              v-model="query"
              aria-label="搜索玩法"
              placeholder="搜索玩法"
              maxlength="40"
          /></label>
        </div>
        <div class="grid">
          <article v-for="item of filtered" :key="item.id" class="box">
            <button class="open" @click="go(item.id)" :aria-label="item.name">
              <div class="cover" :style="{ '--bg': item.bg }">
                <Art :id="item.id" />
              </div>
              <div class="info">
                <b>{{ item.name }}</b><span>{{ item.desc }}</span>
              </div>
            </button>
            <button
              class="heart"
              :aria-label="(isFav(item) ? '取消收藏' : '收藏') + item.name"
              :aria-pressed="isFav(item)"
              @click="toggle('fav', item.id)"
            >
              <Heart :size="18" :fill="isFav(item) ? '#ff83a8' : 'none'" />
            </button>
          </article>
        </div>
        <div v-if="!filtered.length" class="empty">
          {{
            filter === -1 && !query
              ? "点击卡片上的爱心，收藏你喜欢的玩法"
              : "这里还没有匹配的玩法"
          }}<button
            class="btn"
            @click="
              if (!visible.length) reset();
              else tab(0);
            "
          >
            查看全部
          </button>
        </div>
        <button v-if="isHome" class="all" @click="tab(0)">
          查看全部 {{ visible.length }} 个玩法 <ChevronRight :size="16" />
        </button>
      </section>
    </div>
    <footer>
      <Flower2 :size="15" /> PlayPocket ·
      <template v-if="!restricted"
        ><a
          href="https://github.com/guohuiyuan/playpocket"
          target="_blank"
          rel="noopener"
          >源码</a
        >
        ·
        <a
          href="https://github.com/cosZone/astro-koharu"
          target="_blank"
          rel="noopener"
          >Astro Koharu</a
        ></template
      ><template v-else>Astro Koharu</template> · AGPL v3
    </footer>
  </main>
  <dialog ref="settings" :class="{ restricted }">
    <div class="row">
      <h2>插件管理</h2>
      <button aria-label="关闭" @click="settings?.close()">
        <X :size="20" />
      </button>
    </div>
    <label class="motion"
      ><input type="checkbox" v-model="motion" /> 波浪、樱花与主题动效</label
    >
    <Pack v-if="!restricted" />
    <p>选择在本机显示的玩法</p>
    <div class="options">
      <button
        v-for="a of all"
        :key="a.id"
        role="switch"
        :aria-checked="!hidden.includes(a.id)"
        @click="toggle('hidden', a.id)"
      >
        {{ a.name
        }}<span><Check v-if="!hidden.includes(a.id)" :size="15" /></span>
      </button>
    </div>
    <div class="row end">
      <button @click="reset">全部显示</button
      ><button class="btn" @click="settings?.close()">完成</button>
    </div>
  </dialog>
</template>
