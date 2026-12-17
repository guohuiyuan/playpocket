<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { dateKey, load, save } from "../core";
import { index } from "../material";
import { wives, dailyIndex, another } from "../wives";
import { wifeURL, wifeFiles, useWifeArchive } from "../wife-source";
const seed = load("wife-seed", Math.floor(Math.random() * 2 ** 32));
save("wife-seed", seed);
const today = () => dailyIndex(seed, dateKey());
const current = ref(-1),
  pic = ref(""),
  error = ref(""),
  archiveError = ref("");
const role = computed(() => wives[current.value]);
const likes = ref(load<number[]>("wife-stars", []));
function toggle() {
  const i = current.value;
  likes.value = likes.value.includes(i)
    ? likes.value.filter((x) => x !== i)
    : [i, ...likes.value];
  save("wife-stars", likes.value);
}
async function attach(event: Event) {
  const el = event.target as HTMLInputElement;
  const file = el.files?.[0];
  el.value = "";
  if (!file) return;
  try {
    if (!useWifeArchive(await index(file))) throw Error();
    archiveError.value = "";
  } catch {
    archiveError.value = "请使用包含 516 张角色图的 zbpwife-main.zip。";
  }
}
watch([current, wifeFiles], async (_, __, cleanup) => {
  let active = true,
    url = "";
  cleanup(() => {
    active = false;
    if (url.startsWith("blob:")) URL.revokeObjectURL(url);
  });
  pic.value = "";
  error.value = "";
  if (!role.value) return;
  try {
    url = await wifeURL(role.value.path);
    if (active) pic.value = url;
    else if (url.startsWith("blob:")) URL.revokeObjectURL(url);
  } catch {
    if (active) error.value = "读取失败，请重新导入原图包。";
  }
});
</script>
<template>
  <p>从 {{ wives.length }} 位角色中抽一位，今天的相遇会保留到午夜。</p>
  <div v-if="!role" class="ticket">
    <span aria-hidden="true">✦</span>
    <strong>今天会遇见谁？</strong>
    <button class="btn" @click="current = today()">抽今日角色</button>
  </div>
  <template v-else>
    <figure>
      <p v-if="error" role="alert">{{ error }}</p>
      <a v-else-if="pic" :href="pic" target="_blank" rel="noopener noreferrer"
        ><img
          :src="pic"
          referrerpolicy="no-referrer"
          :alt="role.name"
          @error="error = '原图加载失败，可在下方导入本地图库。'"
      /></a>
      <figcaption>
        <strong>{{ role.name }}</strong> · {{ role.work }}
      </figcaption>
    </figure>
    <div class="row">
      <button @click="current = today()" :disabled="current === today()">
        回到今日
      </button>
      <button class="btn" @click="current = another(current)">
        随机换一位
      </button>
      <button @click="toggle">
        {{ likes.includes(current) ? "取消收藏" : "收藏角色" }}
      </button>
    </div>
  </template>
  <details v-if="likes.length">
    <summary>收藏册 · {{ likes.length }}</summary>
    <div class="row">
      <button v-for="i in likes" :key="i" @click="current = i">
        {{ wives[i].name }} · {{ wives[i].work }}
      </button>
    </div>
  </details>
  <p v-if="archiveError" role="alert">{{ archiveError }}</p>
  <label
    >{{
      wifeFiles
        ? "本地图库已连接 · 516 张"
        : "导入 zbpwife-main.zip，可与看图猜角色共用"
    }}<input type="file" accept=".zip" @change="attach"
  /></label>
</template>
<style scoped>
.ticket,
figure {
  margin: 14px auto;
  max-width: 390px;
  background: linear-gradient(145deg, #ffe6ef, #f0eaff);
  border: 5px solid white;
  box-shadow: 0 8px 28px #82558920;
  border-radius: 24px;
  overflow: hidden;
  color: #543651;
}
.ticket {
  display: grid;
  justify-items: center;
  gap: 24px;
  padding: 46px 10px;
}
.ticket span {
  font-size: 58px;
  line-height: 1;
  color: #e1638c;
}
strong {
  font-size: 21px;
}
img {
  display: block;
  width: 100%;
  height: min(45vh, 440px);
  object-fit: contain;
}
figcaption,
details {
  padding: 12px;
}
label {
  display: block;
  font-size: 13px;
  margin-top: 18px;
}
input {
  display: block;
  max-width: 100%;
  margin: 8px auto;
}
</style>
