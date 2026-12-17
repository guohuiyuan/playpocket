<script setup lang="ts">
import { ref, watch, onUnmounted } from "vue";
import { load, save } from "../core";
defineProps<{ restricted: boolean }>();
const canvas = ref<HTMLCanvasElement>(),
  pay = ref(load("payday", 15)),
  end = ref(load("end", "18:00") || "18:00"),
  today = ref(new Date());
const timer = setInterval(() => (today.value = new Date()), 30000);
onUnmounted(() => clearInterval(timer));
let lastDate = 0;
let extra: [string, number][] = [];
function festivals(start: number) {
  if (start === lastDate) return extra;
  lastDate = start;
  extra = [];
  try {
    const fmt = new Intl.DateTimeFormat("en-u-ca-chinese", {
      month: "numeric",
      day: "numeric",
      timeZone: "UTC",
    });
    if (fmt.resolvedOptions().calendar !== "chinese") return extra;
    const names = new Map([
      ["1/1", "春节"],
      ["5/5", "端午节"],
      ["8/15", "中秋节"],
    ]);
    for (let i = 0; i <= 390 && names.size; i++) {
      const key = fmt.format(new Date(start + i * 86400000));
      if (names.has(key)) {
        extra.push([names.get(key)!, i]);
        names.delete(key);
      }
    }
  } catch {
    /* Some embedded WebViews ship without lunar calendar data. */
  }
  return extra;
}
function render() {
  const c = canvas.value?.getContext("2d");
  if (!c) return;
  const now = today.value,
    y = now.getFullYear(),
    m = now.getMonth(),
    d = now.getDate(),
    week = now.getDay();
  const date = (year: number, month: number, day: number) =>
    Date.UTC(year, month, day);
  const start = date(y, m, d);
  const salary = (month: number) =>
    date(y, month, Math.min(pay.value, new Date(y, month + 1, 0).getDate()));
  const left = Math.max(
    0,
    Number(end.value.slice(0, 2)) * 60 +
      Number(end.value.slice(3)) -
      now.getHours() * 60 -
      now.getMinutes(),
  );
  const breaks = [
    ["元旦", 0, 1],
    ["劳动节", 4, 1],
    ["国庆节", 9, 1],
  ] as const;
  const days = breaks.map(
    ([s, month, day]) =>
      [
        s,
        ((date(y, month, day) < start
          ? date(y + 1, month, day)
          : date(y, month, day)) -
          start) /
          86400000,
      ] as const,
  );
  const ordered = [...days, ...festivals(start)].sort((a, b) => a[1] - b[1]);
  const rows = [
    ["周末", week === 0 ? 0 : 6 - week],
    [
      "发薪日",
      ((salary(m) < start ? salary(m + 1) : salary(m)) - start) / 86400000,
    ],
    ...ordered,
  ] as const;
  const height = 510 + rows.length * 78;
  c.canvas.height = height;
  const g = c.createLinearGradient(0, 0, 720, height);
  g.addColorStop(0, "#d1f4e8");
  g.addColorStop(1, "#ffedcf");
  c.fillStyle = g;
  c.fillRect(0, 0, 720, height);
  function label(
    s: string,
    x: number,
    h: number,
    size: number,
    color = "#254850",
  ) {
    c!.font = "bold " + size + "px Microsoft YaHei,sans-serif";
    c!.fillStyle = color;
    c!.fillText(s, x, h);
  }
  label("摸鱼日历", 56, 100, 56);
  label("星期" + "日一二三四五六"[week], 513, 96, 38);
  label(y + " 年 " + (m + 1) + " 月 " + d + " 日", 58, 161, 34);
  let lunar = "";
  try {
    lunar = new Intl.DateTimeFormat("zh-CN-u-ca-chinese", {
      month: "long",
      day: "numeric",
    }).format(now);
  } catch {}
  label(lunar, 510, 157, 26);
  c.fillStyle = "#fffdf7";
  c.fillRect(38, 204, 644, height - 344);
  label(
    !end.value
      ? "请选择下班时间"
      : left
        ? "距下班还有 " + Math.floor(left / 60) + " 小时 " + (left % 60) + " 分"
        : "今天已经下班啦！",
    78,
    286,
    39,
    "#bd4a36",
  );
  rows.forEach(([s, n], i) => {
    const h = 389 + i * 78;
    label("距离" + s, 80, h, 34);
    label(
      n === 0 ? "就是今天" : n + " 天",
      460,
      h,
      38,
      n < 6 ? "#c94469" : "#227b79",
    );
  });
  label(
    [
      "去散个步吧，风很轻。",
      "给水杯续满水，慢慢来。",
      "抬头看看窗外的天空。",
      "今天也要好好吃午饭。",
      "放松肩膀，伸个懒腰。",
      "今天，给自己留点空白。",
      "好好休息也是正经事。",
    ][week],
    56,
    height - 58,
    34,
  );
}
watch([canvas, today, pay, end], render, { flush: "post" });
watch(pay, (v) => save("payday", v));
watch(end, (v) => {
  if (v) save("end", v);
});
function download() {
  render();
  const a = document.createElement("a");
  a.href = canvas.value!.toDataURL();
  a.download = "摸鱼日历.png";
  a.click();
}
</script>
<template>
  <div class="row">
    <label
      >发薪日
      <select aria-label="发薪日" v-model.number="pay">
        <option v-for="n in 31" :value="n">{{ n }} 日</option>
      </select></label
    >
    <label
      >下班 <input type="time" aria-label="日历下班时间" v-model="end"
    /></label>
  </div>
  <canvas
    ref="canvas"
    width="720"
    height="900"
    aria-label="摸鱼日历图"
  ></canvas>
  <p class="hint">
    按双休和节日日期计算，不含调休。发薪日超出当月天数时按月末算。
  </p>
  <button class="btn" v-if="!restricted" @click="download">下载日历</button>
</template>
<style scoped>
canvas {
  width: 360px;
  border-radius: 18px;
  box-shadow: 0 8px 24px #37665c15;
}
</style>
