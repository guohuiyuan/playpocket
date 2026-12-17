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
  ArrowRight,
  X,
  LayoutGrid,
  BookOpen,
  Sparkles,
  Coffee,
  Palette,
  Star,
  Play,
  Check,
} from "lucide-vue-next";
import {
  groups,
  resolveItems,
  load,
  save,
  shuffle,
  type Config,
  type Item,
} from "./core";
import Art from "./Art.vue";
const channels = import.meta.env.MODE;
const modules =
  import.meta.env.MODE === "bilibili" || import.meta.env.MODE === "douyin"
    ? import.meta.glob(["./games/*.vue", "!./games/Tools.vue"])
    : import.meta.glob("./games/*.vue");
const pages = Object.fromEntries(
  Object.entries(modules).map(([k, v]) => [
    k.split("/").pop()!.split(".")[0],
    defineAsyncComponent(v as () => Promise<any>),
  ]),
);
const config = ref<Config>({}),
  ready = ref(false),
  error = ref(""),
  query = ref(""),
  filter = ref(0),
  settings = ref<HTMLDialogElement>(),
  route = ref(location.hash.slice(1)),
  fav = ref(load<string[]>("fav", [])),
  hidden = ref(load<string[]>("hidden", []));
const all = computed(() => resolveItems(config.value)),
  visible = computed(() => resolveItems(config.value, hidden.value));
const current = computed(() => visible.value.find((x) => x.id === route.value));
const feature = computed(
  () =>
    visible.value.find((x) => x.id === config.value.featured) ??
    visible.value[0],
);
const filtered = computed(() =>
  visible.value.filter(
    (x) =>
      (filter.value === 0 ||
        (filter.value === -1
          ? fav.value.includes(x.id)
          : filter.value === x.group)) &&
      [x.name, x.desc, x.id]
        .join("")
        .toLowerCase()
        .includes(query.value.trim().toLowerCase()),
  ),
);
const icons = [LayoutGrid, Gamepad2, BookOpen, Sparkles, Coffee, Palette];
const change = () => {
  route.value = location.hash.slice(1);
};
const go = (id = "") => {
  if (!id) {
    history.replaceState(null, "", location.pathname + location.search);
    change();
  } else location.hash = id;
};
let lastY = 0;
watch(current, async (item, old) => {
  if (!old && item) lastY = scrollY;
  document.title = (item ? item.name + " · " : "") + "玩点啥 · PlayPocket";
  await nextTick();
  scrollTo(0, item ? 0 : lastY);
});
function toggle(list: "fav" | "hidden", id: string) {
  const target = list === "fav" ? fav : hidden;
  target.value = target.value.includes(id)
    ? target.value.filter((x) => x !== id)
    : [...target.value, id];
  if (!save(list, target.value)) error.value = "当前环境仅在本次页面中保存偏好";
}
function reset() {
  hidden.value = [];
  save("hidden", []);
  filter.value = 0;
  query.value = "";
}
function random() {
  const a = shuffle(filtered.value);
  if (a.length) go(a[0].id);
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
  } catch {
    error.value = "插件配置读取失败，请刷新页面";
    config.value = { enabled: [] };
  }
  ready.value = true;
});
onUnmounted(() => window.removeEventListener("hashchange", change));
</script>
<template>
  <header>
    <div class="wrap bar">
      <button
        class="brand"
        @click="
          go();
          filter = 0;
          query = '';
        "
      >
        <img src="/icon.svg" width="43" alt="" />玩点啥<span>PlayPocket</span>
      </button>
      <div class="right">
        <button
          class="plain fav"
          :class="{ active: filter === -1 }"
          @click="
            go();
            filter = filter === -1 ? 0 : -1;
            query = '';
          "
        >
          <Heart
            :size="19"
            :fill="filter === -1 ? '#fc816a' : 'none'"
          />我的收藏
        </button>
        <button
          class="round"
          aria-label="插件管理"
          @click="settings?.showModal()"
        >
          <Settings2 :size="20" />
        </button>
      </div>
    </div>
  </header>
  <main class="wrap" v-if="ready">
    <p v-if="error" role="alert">{{ error }}</p>
    <template v-if="current">
      <div class="gamebar">
        <button class="plain" @click="go()">
          <ArrowLeft :size="18" />返回首页</button
        ><button class="plain" @click="toggle('fav', current.id)">
          <Heart :size="18" :fill="isFav(current) ? '#ff826d' : 'none'" />{{
            isFav(current) ? "已收藏" : "收藏"
          }}
        </button>
      </div>
      <section class="game" :style="{ '--tint': current.bg }">
        <h1>{{ current.name }}</h1>
        <component
          :is="pages[current.component]"
          :key="current.id"
          :id="current.id"
          :restricted="channels === 'bilibili' || channels === 'douyin'"
        />
      </section>
    </template>
    <template v-else>
      <section
        class="hero"
        v-if="feature && filter === 0 && !query"
        :style="feature.id === 'fishing' ? {} : { background: feature.bg }"
      >
        <img
          v-if="feature.id === 'fishing'"
          class="lake"
          src="/lake.svg"
          alt="戴绿帽的橘猫坐在湖边钓鱼"
        /><Art v-else :id="feature.id" class="featureArt" />
        <div class="caption">
          <div class="pick"><Star :size="15" fill="#ffcd47" />精选推荐</div>
          <h1>{{ feature.name }}</h1>
          <p>
            {{
              feature.id === "fishing"
                ? "抛下鱼钩，看看今天能钓到什么？"
                : feature.desc
            }}
          </p>
          <button class="primary" @click="go(feature.id)">
            开始玩 <ArrowRight :size="18" />
          </button>
        </div>
      </section>
      <div class="headline">
        <h2>
          {{ filter === -1 ? "我的收藏" : "探索玩法" }}
          <small>{{ filtered.length }}</small>
        </h2>
        <div class="actions">
          <label v-if="channels !== 'douyin' && channels !== 'bilibili'"
            ><Search :size="17" /><input
              type="search"
              v-model="query"
              placeholder="搜索玩法"
              aria-label="搜索玩法"
              maxlength="40" /></label
          ><button class="plain" @click="random" :disabled="!filtered.length">
            <Dices :size="19" />随机玩
          </button>
        </div>
      </div>
      <nav aria-label="分类">
        <button
          v-for="(g, i) in groups"
          :key="i"
          :class="{ selected: filter === i }"
          @click="filter = i"
        >
          <component :is="icons[i]" :size="16" />{{ g }}
        </button>
      </nav>
      <div class="grid">
        <article v-for="item of filtered" :key="item.id">
          <button class="open" @click="go(item.id)" :aria-label="item.name">
            <div class="cover" :style="{ background: item.bg }">
              <Art :id="item.id" />
            </div>
            <div class="info">
              <b>{{ item.name }}</b
              ><span>{{ item.desc }}</span
              ><Play :size="16" fill="currentColor" />
            </div>
          </button>
          <button
            class="heart"
            :aria-label="(isFav(item) ? '取消收藏' : '收藏') + item.name"
            :aria-pressed="isFav(item)"
            @click="toggle('fav', item.id)"
          >
            <Heart :size="17" :fill="isFav(item) ? '#ff7e68' : 'none'" />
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
            query = '';
            filter = 0;
            if (!visible.length) reset();
          "
        >
          查看全部
        </button>
      </div>
    </template>
    <footer>
      玩点啥 · PlayPocket
      <span v-if="channels === 'web' || channels === 'development'">
        /
        <a
          href="https://github.com/guohuiyuan/playpocket"
          target="_blank"
          rel="noopener"
          >GitHub</a
        >
        · AGPL v3</span
      >
    </footer>
  </main>
  <dialog ref="settings">
    <div class="row">
      <h2>插件管理</h2>
      <button class="round" aria-label="关闭" @click="settings?.close()">
        <X :size="18" />
      </button>
    </div>
    <p>选择在本机首页显示的玩法</p>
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
      <button class="plain" @click="reset">全部显示</button
      ><button class="btn" @click="settings?.close()">完成</button>
    </div>
  </dialog>
</template>
