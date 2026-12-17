<script setup lang="ts">
import {
  connect,
  connected,
  disconnect,
  online,
  library,
  mount,
  status,
  loading,
} from "./material";
defineProps<{ records?: number }>();
function select(e: Event) {
  const el = e.target as HTMLInputElement;
  if (el.files?.[0]) mount(el.files[0]);
  el.value = "";
}
</script>
<template>
  <div class="pack">
    <span>{{
      status ||
      (records
        ? "连接素材以读取 " + records + " 条原库记录"
        : "连接素材，读取原图和完整资料库")
    }}</span><button v-if="!connected" @click="connect" :disabled="loading">
      {{ records ? "在线读取" : "在线原图" }}</button
    ><button v-else @click="disconnect" :disabled="loading">断开</button
    ><label
      >{{ library.size ? "更换原包" : "选择 ZIP"
      }}<input
        type="file"
        accept=".zip"
        aria-label="选择素材压缩包"
        :disabled="loading"
        @change="select" /></label
    ><small v-if="!library.size"
      >可从 GitHub 按需读取，或选择本地 zbpdata-main.zip。仅本页有效。</small
    >
  </div>
</template>
<style scoped>
.pack {
  font-size: 14px;
  margin: 14px auto;
  max-width: 460px;
  padding: 10px;
  border-radius: 14px;
  background: #84acc31a;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}
.pack label {
  position: relative;
  padding: 6px 12px;
  background: #fbc6d7;
  color: #332632;
  border-radius: 12px;
  cursor: pointer;
}
.pack label:focus-within {
  outline: 2px solid;
}
.pack input {
  position: absolute;
  inset: 0;
  opacity: 0;
  width: 100%;
  cursor: pointer;
}
.pack small {
  width: 100%;
  text-align: center;
}
</style>
