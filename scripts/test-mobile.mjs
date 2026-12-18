import { chromium } from "@playwright/test";
import { unzipSync } from "fflate";
import { readFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const dir = "dist/releases/";
const reports = JSON.parse(readFileSync(dir + "manifest.json"));
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || undefined,
});
const screens = "test-results/mobile/";
mkdirSync(screens, { recursive: true });
try {
  for (const r of reports) {
    const zip = readFileSync(dir + r.name);
    assert.equal(createHash("sha256").update(zip).digest("hex"), r.sha256);
    assert(zip.length < 50000000);
    const files = unzipSync(zip);
    assert.equal(
      Object.keys(files).filter((k) => /^(media|mix|hyaku)\//.test(k)).length,
      r.assets,
    );
    const dy = r.name.startsWith("douyin");
    const main = r.name.endsWith("/main.zip");
    const page = await browser.newPage({
      viewport: { width: 390, height: 750 },
      hasTouch: true,
      isMobile: true,
    });
    const bad = [];
    page.setDefaultTimeout(3500);
    page.on("pageerror", (e) => bad.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") bad.push(e.text());
    });
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url()),
        path = url.pathname.slice(7) || "index.html";
      if (url.origin !== "http://127.0.0.1" || !files[path]) {
        if (url.pathname === "/favicon.ico")
          return route.fulfill({ status: 204 });
        bad.push(url.href);
        return route.abort();
      }
      const type =
        {
          jpg: "image/jpeg",
          png: "image/png",
          svg: "image/svg+xml",
          mp3: "audio/mpeg",
          js: "application/javascript",
          css: "text/css",
          json: "application/json",
          html: "text/html",
        }[path.split(".").pop()] || "application/octet-stream";
      return route.fulfill({
        body: Buffer.from(files[path]),
        contentType: type,
      });
    });
    await page.addInitScript((dy) => {
      if (dy)
        window.dy = {
          deferFeedReady: () => () => (window.ready = true),
          getSafeArea: () =>
            window.mockArea ?? { safeArea: { top: 0, bottom: innerHeight } },
          onSafeAreaChange: () => {},
          onLifecycleChange: (fn) => {
            window.life = fn;
            fn({ visible: true, scene: "feed" });
          },
          loadArchive: async () => ({ ok: true, exist: false }),
          saveArchive: async (data) => {
            window.snapshot = data;
            return { ok: true };
          },
          createInnerAudioContext: () => new Audio(),
        };
      const ctx = CanvasRenderingContext2D.prototype;
      const draw = ctx.drawImage;
      ctx.drawImage = function (image, ...args) {
        if (this.canvas.id === "game")
          window.drawnWidth = image.naturalWidth || image.width;
        if (this.canvas.id === "game" && image.src?.includes("/fortune/"))
          window.ink = { file: image.src.split("/").pop(), args };
        if (this.canvas.id === "game" && image.src?.includes("/media/"))
          window.draws.push([image.naturalWidth, image.naturalHeight, ...args]);
        return draw.call(this, image, ...args);
      };
      const fill = ctx.fillText,
        rect = ctx.fillRect;
      window.labels = [];
      window.draws = [];
      ctx.fillRect = function (...a) {
        if (this.canvas.id === "game" && a[2] === 360) {
          window.labels = [];
          window.draws = [];
          window.ink = null;
        }
        return rect.apply(this, a);
      };
      ctx.fillText = function (t, x, y, ...a) {
        if (this.canvas.id === "game")
          window.labels.push({
            t: String(t),
            x:
              ((x * this.getTransform().a + this.getTransform().e) *
                innerWidth) /
              this.canvas.width,
            y:
              ((y * this.getTransform().d + this.getTransform().f) *
                innerHeight) /
              this.canvas.height,
          });
        return fill.call(this, t, x, y, ...a);
      };
    }, dy);
    await page.goto("http://127.0.0.1/entry/");
    const shot = (n) =>
      page.screenshot({
        path: screens + r.name.replace("/", "-") + "-" + n + ".png",
      });
    const labels = async () => page.evaluate(() => window.labels);
    const wait = async () =>
      page.evaluate(
        () =>
          new Promise((ok) =>
            requestAnimationFrame(() => requestAnimationFrame(() => ok(true))),
          ),
      );
    const click = async (name) => {
      await wait();
      const items = await labels();
      const hit = items.find((l) => l.t === name);
      assert(
        hit,
        "missing " +
          name +
          " on " +
          r.name +
          " / " +
          items.map((x) => x.t).join("|") +
          bad,
      );
      assert(hit.y >= 0 && hit.y <= 750);
      await page.touchscreen.tap(hit.x, hit.y);
      await wait();
    };
    const has = async (t) =>
      assert(
        (await labels()).some((x) => x.t.includes(t)),
        t + " " + JSON.stringify(await labels()),
      );
    if (!dy && r.name === "bilibili/guess.zip") {
      const input = page.getByRole("textbox", { name: "角色名" });
      const canvas = page.locator(".crop canvas");
      await canvas.waitFor();
      await shot("home");
      assert.equal(await canvas.getAttribute("width"), "8");
      assert.equal(await page.locator(".choices").count(), 0);
      const choose = async (name) =>
        page.getByRole("button", { name, exact: true }).click();
      await choose("查看候选");
      const choices = page.locator(".choices button");
      assert.equal(await choices.count(), 4);
      await input.fill("输入中");
      for (const [width, height] of [
        [1440, 860],
        [1280, 720],
        [850, 390],
        [320, 320],
        [375, 375],
        [390, 844],
        [390, 372],
        [420, 900],
      ]) {
        await page.setViewportSize({ width, height });
        await wait();
        assert.equal(await input.inputValue(), "输入中");
        assert.equal(await canvas.getAttribute("width"), "8");
        const fit = await page.evaluate(() => {
          const bounds = Array.from(
            document.querySelectorAll("input,button,canvas"),
          ).map((e) => e.getBoundingClientRect());
          return {
            width: document.documentElement.scrollWidth,
            bottom: Math.max(...bounds.map((x) => x.bottom + scrollY)),
          };
        });
        assert(
          fit.width <= width && fit.bottom <= height + 2,
          JSON.stringify({ width, height, fit }),
        );
        if (width === 1280 || width === 320 || height === 844)
          await shot(width + "x" + height);
      }
      await input.press("Enter");
      await page.locator(".crop canvas[width='12']").waitFor();
      await choose("提示");
      await choose("提示");
      assert.equal(await canvas.getAttribute("width"), "24");
      await choose("跳过");
      await canvas.waitFor();
      const imagePath = await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .filter((e) => e.name.includes("/media/"))
          .at(-1)
          ?.name.split("/")
          .pop(),
      );
      const filename = JSON.parse(readFileSync("src/packs/wives.json"))[
        Number(imagePath.split(".")[0])
      ];
      const answer = filename.slice(
        filename.indexOf("]") + 1,
        filename.lastIndexOf("."),
      );
      await choose("查看候选");
      await page
        .locator(".choices")
        .getByRole("button", { name: answer, exact: true })
        .tap();
      await page.getByText(/答对了/).waitFor();
      const reveal = async () => {
        const img = page.locator(".crop img");
        await img.waitFor();
        assert(
          await img.evaluate(async (e) => {
            await e.decode();
            return e.naturalWidth > 24 && e.naturalHeight > 24;
          }),
        );
        assert(!(await canvas.isVisible()));
      };
      await reveal();
      await shot("won");
      await choose("下一题");
      await canvas.waitFor();
      for (const name of ["不认识", "猜不到", "想不到"]) {
        await input.fill(name);
        await choose("提交");
      }
      await page.getByText(/机会用完了/).waitFor();
      await reveal();
      await shot("lost");
      await choose("下一题");
      await canvas.waitFor();
      assert.equal(await page.locator(".crop img").count(), 0);
    } else if (main && !dy) {
      await page.setViewportSize({ width: 375, height: 375 });
      const go = async (k) => page.goto("http://127.0.0.1/entry/#" + k);
      const { enabled } = JSON.parse(
        new TextDecoder().decode(files["plugins.json"]),
      );
      assert.equal(enabled.length, 21);
      assert(!enabled.includes("wife"));
      const ribbon = await page.locator(".ribbon").boundingBox();
      assert(ribbon && ribbon.width < 30 && ribbon.height >= 44);
      for (const [name, bytes] of Object.entries(files)) {
        if (name.endsWith(".js"))
          assert.doesNotMatch(
            new TextDecoder().decode(bytes),
            /type:"(?:search|file|text)"|我的图库|真心话大冒险|github\.com|upload\.wikimedia\.org/,
            name,
          );
      }
      assert.deepEqual(
        Object.keys(files)
          .filter((f) => f.startsWith("covers/"))
          .sort(),
        enabled.map((id) => "covers/" + id + ".webp").sort(),
      );
      assert(
        !Object.keys(files).some((f) =>
          /Party-|Vote-|Duel-|Portrait-|symbols\.bin/.test(f),
        ),
      );
      await page.getByRole("button", { name: "全部", exact: true }).click();
      await page.waitForFunction(
        () => document.querySelectorAll("article img.art").length === 21,
      );
      await page
        .locator("article img.art")
        .evaluateAll((list) => Promise.all(list.map((img) => img.decode())));
      for (const id of enabled) {
        await go(id);
        await page
          .locator(".game > :nth-child(2)")
          .waitFor({ state: "attached" });
        assert.equal(
          await page
            .locator(
              'input:not([type="checkbox"],[type="range"],[type="time"]),textarea,a[href]',
            )
            .count(),
          0,
          id,
        );
        if (id === "shindan")
          await page.getByLabel("测定名字").selectOption({ index: 1 });
      }
      await go("mcfish");
      await page.locator("img[alt=装备]").evaluate((i) => i.decode());
      await go("poker");
      await page.getByText("原版 54 张", { exact: true }).click();
      await page.getByText("抽扑克", { exact: true }).click();
      await page.locator("img.original").evaluate((i) => i.decode());
    } else {
      await page.waitForFunction(() => window.labels.length > 3);
      if (dy) {
        assert(await page.evaluate(() => window.ready));
        await page.evaluate(() => {
          window.life({ scene: "feed", visible: false });
          window.life({ scene: "detail", visible: true });
        });
      }
      await wait();
      await page.waitForTimeout(190);
      await shot("home");
      if (main) {
        const gameActions = {
          表情组合: ["随机组合"],
          摸鱼日历: ["推迟 15 分"],
          "Shindan 测定": ["开始测定"],
          百人一首: ["对下句"],
          悠闲钓鱼: ["抛竿", "立即收线"],
          猜成语: ["自由练习"],
          音感挑战: ["听两个音", "第一个"],
          云养猫: ["喂食"],
          像素钓鱼: ["钓鱼"],
          今天吃什么: ["随机换一道"],
          猜单词: ["6 字母"],
          幸运转盘: ["开始转动"],
          人生重开: ["开始人生"],
          表情猜谜: ["查看候选"],
          翻牌记忆: ["12 对"],
          日语小测: [],
          口袋空调: ["开机", "关机"],
          随机抽牌: ["抽一张"],
          下班倒计时: ["提前 15 分"],
          迷你作曲家: ["1", "2", "播放"],
          早晚打卡: ["晚安 · 开始记录", "早安 · 结束记录"],
        };
        for (const [name, actions] of Object.entries(gameActions)) {
          for (
            let j = 0;
            j < 5 && !(await labels()).some((x) => x.t === name);
            j++
          )
            await click("下一页");
          await click(name);
          await has("‹ 返回");
          for (const act of actions) await click(act);
          if (name === "像素钓鱼") {
            await page.waitForTimeout(1050);
            await has("今日 1 / 50");
            await shot("fish");
          }
          if (name === "表情猜谜") await shot("quiz");
          if (name === "随机抽牌") await has("51 张");
          await click("‹ 返回");
          assert.deepEqual(bad, []);
        }
      } else if (r.name.includes("/wife.")) {
        if (!dy) {
          assert.equal(r.assets, 515);
          assert(!files["media/220.jpg"]);
          assert(
            !new TextDecoder().decode(files["main.js"]).includes("沙奈朵.jpeg"),
          );
        }
        await has((dy ? "516" : "515") + " 位角色");
        await click("抽今日角色");
        await page.waitForTimeout(200);
        await shot("daily");
        await click("收藏角色");
        await has("取消收藏");
        await click("随机换一位");
        await has("收藏角色");
        await click("回到今日");
        await has("取消收藏");
        await click("收藏册 · 1");
        await click("退出收藏");
      } else if (r.name.includes("/guess.")) {
        await has("Wife 图库 · 516");
        for (const step of [2, 3, 4]) {
          await click("提示");
          await has("清晰度 " + step + "/4");
          await has("剩 3 次");
        }
        await has("已达上限");
        await click("查看候选");
        await has("收起候选");
        await click("跳过");
        await has("清晰度 1/4");
        await has("提示");
        if (dy) {
          await page.evaluate(() => {
            window.mockArea = {
              safeArea: { left: 12, top: 116, right: 378, bottom: 620 },
              avoidAreas: [{ left: 329, top: 356, right: 390, bottom: 658 }],
            };
            window.life({ scene: "feed", visible: true });
          });
          await wait();
          const skip = (await labels()).find((v) => v.t === "跳过");
          assert(skip.x < 329 && skip.y > 116 && skip.y < 620);
          await click("提示");
          await has("清晰度 2/4");
          await click("跳过");
          await has("清晰度 1/4");
          await page.evaluate(() => {
            delete window.mockArea;
            window.life({ scene: "detail", visible: true });
          });
          await wait();
        }
        await click("原包角色 · 48");
        await click("Wife 图库 · 516");
        await page.waitForTimeout(240);
        await click("查看候选");
        assert.equal(await page.evaluate(() => window.drawnWidth), 8);
        const skip = (await labels()).find((item) => item.t === "跳过");
        const choices = (await labels()).filter((item) => item.y > skip.y + 30);
        for (const option of choices) {
          if ((await labels()).some((item) => item.t === "下一题")) break;
          await page.touchscreen.tap(option.x, option.y);
          await wait();
        }
        await has("下一题");
        assert((await page.evaluate(() => window.drawnWidth)) > 24);
        await shot("reveal");
        await click("下一题");
        await page.waitForTimeout(220);
        await has("清晰度 1/4");
        assert.equal(await page.evaluate(() => window.drawnWidth), 8);
      } else if (r.name.includes("pig")) {
        await click("下一张");
        await click("收藏这张");
        await has("取消收藏");
        await click("下一组 ›");
        await has("已收藏");
      } else if (r.name.includes("today")) {
        const onCard = async () => {
          await page.waitForFunction(() => window.ink);
          const ink = await page.evaluate(() => window.ink);
          const rows = JSON.parse(readFileSync("src/packs/fortune.json"));
          const row = rows[Number(ink.file.split(".")[0])];
          assert(row);
          const items = await labels();
          assert(
            items.some((x) => x.t === row.title) &&
              items.some((x) => x.t === row.content),
            "caption must match sakura layer",
          );
          assert.deepEqual(ink.args.slice(0, 4), [0, 0, 180, 380]);
          assert(ink.args[4] < 130 && ink.args[5] > 90);
          return row.content;
        };
        const daily = await onCard();
        await click("随机换一签");
        const changed = await onCard();
        assert.notEqual(changed, daily);
        await click("下一组 ›");
        assert.equal(await onCard(), changed);
        await click("回到今日签");
        assert.equal(await onCard(), daily);
      } else if (r.name.includes("tarot")) {
        await click("抽取 3 张");
        await click("下一张");
        await has("2 / 3");
      } else {
        const checkWish = async () => {
          await page.waitForFunction(() => window.draws.length === 42);
          const draws = await page.evaluate(() => window.draws);
          assert.deepEqual(draws[0].slice(0, 2), [1920, 1080]);
          assert.deepEqual(draws.at(-1).slice(0, 2), [650, 135]);
          for (const row of draws.slice(1, -1))
            assert.deepEqual(row.slice(0, 2), [146, 1080]);
        };
        await checkWish();
        await click("十连抽取");
        await has("普通十连 1 次");
        await has("恭喜你抽到了");
        await checkWish();
        await shot("ten");
        await page.setViewportSize({ width: 375, height: 375 });
        await wait();
        await checkWish();
        const bg = await page.evaluate(() => window.draws[0]);
        assert(bg[3] + bg[5] <= 354, "ten-pull must fit on a half screen");
        await page.touchscreen.tap(187, 220);
        await wait();
        await has("第 5 张");
        await shot("ten-half");
        await page.setViewportSize({ width: 390, height: 750 });
        await wait();
        await click("五星卡池");
        await click("十连抽取");
        await checkWish();
        await has("普通十连 1 次");
        await click("查看图鉴");
        await click("下一页");
      }
      for (const [width, height] of [
        [1366, 768],
        [1920, 1080],
        [740, 360],
        [280, 420],
        [412, 915],
        [375, 375],
      ]) {
        await page.setViewportSize({ width, height });
        await wait();
        const css = await page.locator("canvas#game").evaluate((el) => {
          const t = el.getContext("2d").getTransform();
          return {
            stage: (t.a * 360 * innerWidth) / el.width,
            left: (t.e * innerWidth) / el.width,
          };
        });
        assert(
          css.stage <= Math.min(577, width + 1) &&
            css.stage >= Math.min(255, width - 1),
        );
        assert(Math.abs(css.stage / 2 + css.left - width / 2) < 2);
        if (width === 1366) await shot("desktop");
      }
      await page.waitForTimeout(205);
      await shot("short");
      if (r.name.endsWith("/guess.zip")) {
        await click("查看候选");
        await has("收起候选");
        await shot("options");
        assert(!(await labels()).some((item) => item.t === "下移"));
        await click("收起候选");
      }
      if (dy) {
        await page.evaluate(() =>
          window.life({ scene: "feed", visible: true }),
        );
        await wait();
      }
    }
    assert.deepEqual(bad, []);
    console.log("PASS", r.name, r.assets);
    await page.close();
  }
} finally {
  await browser.close();
}
