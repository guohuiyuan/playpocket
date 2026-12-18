import { test, expect, type Page } from "@playwright/test";
import { catalog } from "../src/core";
import { existsSync, readFileSync } from "node:fs";

const multiplayer = ["party", "dicejar", "coins", "roulette", "vote", "chess"];
const hidden = [...multiplayer, "story", "rsc", "words", "jptingroom"];
const solo = catalog.filter((x) => !hidden.includes(x.id));
const click = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true }).click({ timeout: 3500 });
const failures = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const bad: string[] = [];
  failures.set(page, bad);
  page.on("pageerror", (e) => bad.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") bad.push(e.text());
  });
  page.on("response", (r) => {
    if (!r.ok() && r.status() !== 304) bad.push(r.url());
  });
  page.on("request", (r) => {
    if (
      r.url().startsWith("http") &&
      !r.url().startsWith("http://127.0.0.1:4173/")
    )
      bad.push("external " + r.url());
  });
});
test.afterEach(({ page }) => {
  expect(failures.get(page)).toEqual([]);
});
test("original ten-pull preview, selectable strips, export and saved mode", async ({
  page,
}) => {
  test.skip(
    !existsSync("dist/web/wishes/0.png"),
    "Build without staged artwork",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/web/#genshin");
  await expect(page.getByText(/卡池预览/)).toBeVisible();
  await click(page, "原神十连");
  const image = page.locator(".hand canvas");
  const download = page.waitForEvent("download");
  await click(page, "保存十连图");
  const png = readFileSync(await (await download).path());
  expect(png.readUInt32BE(16)).toBe(1920);
  expect(png.readUInt32BE(20)).toBe(1080);
  expect(png.length).toBeGreaterThan(250000);
  await page.locator(".hand .tile").last().click();
  await expect(page.locator(".tools")).toContainText("已有");
  await expect(page.locator(".game")).toContainText("普通十连 1 次");
  await expect(page.locator(".reply")).toContainText("五星");
  await click(page, "五星卡池");
  await click(page, "原神十连");
  await expect(page.locator(".hand .star5")).toHaveCount(10);
  const hand = await image.getAttribute("aria-label");
  await page.reload();
  await expect(page.locator(".game button.on")).toHaveText("五星卡池");
  await expect(image).toHaveAttribute("aria-label", hand!);
  await expect(page.locator(".game")).toContainText("普通十连 1 次");
  await expect(page.locator(".tools")).toBeVisible();
  await page.setViewportSize({ width: 320, height: 320 });
  expect(await image.evaluate((e) => e.clientWidth)).toBeLessThanOrEqual(320);
});
for (const channel of ["web", "bilibili", "douyin"]) {
  test(channel + " registry and every plugin on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/" + channel + "/");
    const items = solo.filter(
      (x) =>
        (x.component !== "Library" ||
          (channel === "web" && x.id === "cpstory")) &&
        (channel === "web" ||
          ![
            "text",
            "words",
            "poster",
            "photo",
            "lots",
            "tarot",
            "today",
            "anotherfortune",
            "pig",
            "fadian",
            "symbols",
            "reborn",
            "dailywife",
            "genshin",
            "diana",
            "curse",
          ].includes(x.id)),
    );
    await expect(page.locator("article")).toHaveCount(9);
    await expect(page.locator(".scene img.art")).toHaveAttribute(
      "src",
      "./covers/mcfish.webp",
    );
    await expect(page.locator("article img.art")).toHaveCount(9);
    await page
      .locator("img.art")
      .evaluateAll((list) =>
        Promise.all(list.map((el) => (el as HTMLImageElement).decode())),
      );
    if (channel !== "web")
      await expect(page.locator("input[type=search]")).toHaveCount(0);
    if (channel === "web")
      await page.screenshot({ path: "test-results/mobile.png" });
    await click(page, "全部");
    await expect(page.locator("article")).toHaveCount(items.length);
    for (const x of items) {
      await click(page, x.name);
      await expect(page.locator(".game h1")).toHaveText(x.name);
      await expect(page.locator(".game > :nth-child(2)")).toBeVisible();
      if (channel !== "web")
        await expect(
          page.locator(
            "textarea,input[type=file],input[type=text]:not([aria-label=角色名])",
          ),
        ).toHaveCount(0);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(375);
      if (x.id === "idiom") {
        await expect(page.locator(".clue")).toHaveText(/[一-龥]{2}|□□□□/);
      }
      if (channel === "web") {
        switch (x.id) {
          case "fishing":
            await click(page, "抛竿");
            await click(page, "立即收线");
            await expect(page.getByText(/鱼竿.*背包 1/)).toBeVisible();
            await click(page, "出售全部");
            break;
          case "dish":
            await click(page, "随机出菜");
            await expect(page.getByText("再换一道")).toBeVisible();
            break;
          case "life":
            await click(page, "抽取身份");
            await click(page, "拆开信");
            await click(page, "翻开未来");
            await expect(page.getByText("重新出发")).toBeVisible();
            break;
          case "today":
            await click(page, "打开今日心情卡");
            break;
          case "pitch":
            await click(page, "播放两个音");
            await click(page, "更高");
            await click(page, "下一题");
            break;
          case "word":
          case "idiom":
            await page
              .locator("form input")
              .fill(x.id === "word" ? "apple" : "七上八下");
            await click(page, "提交");
            await expect(
              page.locator(".line").first().locator(".miss,.near,.hit"),
            ).toHaveCount(x.id === "word" ? 5 : 4);
            break;
          case "emoji":
          case "jp":
            for (let i = 0; i < 5; i++) {
              if (x.id === "emoji") await click(page, "查看候选");
              await page.locator(".options-list button").first().click();
              await click(page, i === 4 ? "查看成绩" : "下一题");
            }
            await expect(page.getByText("再来一局")).toBeVisible();
            break;
          case "wheel":
            await click(page, "转一下");
            await expect(page.locator(".game h3")).not.toHaveText("转动中…");
            break;
          case "memory":
            await click(page, "第1张牌");
            await click(page, "第2张牌");
            await expect(page.getByText(/1 步/)).toBeVisible();
            break;
          case "poker":
            await click(page, "抽一张");
            await expect(page.getByText(/剩余 51/)).toBeVisible();
            break;
          case "tarot":
            await click(page, "抽三张牌");
            await expect(page.locator("strong").first()).not.toHaveText("✦");
            break;
          case "cpstory":
            await expect(page.locator(".game")).toContainText("原库精选 20 条");
            await page.getByLabel("第一位", { exact: true }).fill("小秋");
            await page.getByLabel("第二位", { exact: true }).fill("小冬");
            await click(page, "随机抽取");
            await expect(page.locator(".panel")).toContainText("小秋");
            await expect(page.locator(".panel")).toContainText("小冬");
            break;
          case "ac":
            await click(page, "开机");
            await click(page, "＋");
            await expect(page.locator(".large")).toHaveText("26°C");
            await click(page, "关机");
            break;
          case "sleep":
            await click(page, "晚安 · 开始记录");
            await click(page, "早安 · 结束记录");
            await expect(page.getByText("还没有记录")).toHaveCount(0);
            break;
          case "time":
            await page.getByLabel("下班时间").fill("12:42");
            break;
          case "music":
            await click(page, "Do");
            await click(page, "播放");
            await click(page, "停止");
            break;
          case "text":
            await click(page, "卦象");
            await click(page, "转换");
            await click(page, "结果移到输入框");
            await click(page, "还原");
            await expect(page.locator(".panel")).toHaveText("Hello PlayPocket");
            break;
          case "lots":
            await click(page, "抽下一项");
            await expect(page.getByText(/1 \/ 20/)).toBeVisible();
            break;
          case "poster":
          case "photo":
            if (x.id === "photo") {
              await page.locator(".game input[type=file]").setInputFiles({
                name: "test.png",
                mimeType: "image/png",
                buffer: await page.screenshot(),
              });
              await click(page, "旋转");
            }
            const down = page.waitForEvent("download");
            await click(page, "下载 PNG");
            expect((await down).suggestedFilename()).toBe("playpocket.png");
            break;
        }
      }
      await click(page, "返回首页");
    }
  });
}
test("favorites hidden persistence and search", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto("/web/");
  await expect(page.locator("article")).toHaveCount(9);
  await page.screenshot({ path: "test-results/desktop.png" });
  await click(page, "收藏猜成语");
  await click(page, "我的收藏");
  await expect(page.locator("article")).toHaveCount(1);
  await click(page, "我的收藏");
  await click(page, "插件管理");
  await page.getByRole("switch", { name: "猜成语", exact: true }).click();
  await click(page, "完成");
  await page.reload();
  await click(page, "全部");
  await expect(page.locator("article")).toHaveCount(
    solo.filter((x) => x.component !== "Library" || x.id === "cpstory").length -
      1,
  );
  await page.getByRole("searchbox").fill("成语");
  await expect(page.locator("article")).toHaveCount(1);
});
test("runtime override and blocked hash", async ({ page }) => {
  await page.route("**/plugins.json", (route) =>
    route.fulfill({ json: { enabled: ["word", "dish"], featured: "dish" } }),
  );
  await page.goto("/web/#fishing");
  await expect(page.locator("article")).toHaveCount(2);
  await expect(page.locator(".hero h1")).toHaveText("今天吃什么");
  await click(page, "开始玩");
  await expect(page.locator(".game h1")).toHaveText("今天吃什么");
});

test("Koharu preferences persist and picks remain configurable", async ({
  page,
}) => {
  await page.goto("/web/");
  await expect(page.locator(".wave use")).toHaveCount(3);
  await expect(page.locator("article").first()).toContainText("猜成语");
  await click(page, "切换深色");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await click(page, "插件管理");
  await page.getByRole("checkbox").uncheck();
  await page.getByRole("switch", { name: "音感挑战" }).click();
  await click(page, "完成");
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/motion-off/);
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.locator("article")).toHaveCount(8);
  await expect(page.locator(".petals")).toHaveCount(0);
  await click(page, "切换浅色");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});
for (const channel of ["web", "bilibili", "douyin"]) {
  test(
    channel +
      " features pixel fishing, retires story and supports wheel groups",
    async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto("/" + channel + "/#story");
      await expect(page.locator(".hero h1")).toHaveText("像素钓鱼");
      await expect(page.locator("article")).toHaveCount(9);
      await expect(
        page.locator("article").filter({ hasText: "像素钓鱼" }),
      ).toHaveCount(0);
      await expect(
        page.locator("article").filter({ hasText: "悠闲钓鱼" }),
      ).toHaveCount(1);
      await page
        .locator(".hero img")
        .evaluate((image: HTMLImageElement) => image.decode());
      await click(page, "开始玩");
      await expect(page).toHaveURL(/#mcfish$/);
      await expect(page.locator(".game h1")).toHaveText("像素钓鱼");
      await click(page, "钓鱼");
      await expect(page.locator(".game")).toContainText("今日 1 / 50 竿");
      await page.goto("/" + channel + "/#wheel");
      await click(page, "更多分组");
      await expect(page.locator(".game button[aria-pressed]")).toHaveCount(16);
      await click(page, "早餐");
      await click(page, "收起分组");
      const wheel = page.locator(".wheel span");
      await expect(wheel).toHaveCount(8);
      const prev = await wheel.allTextContents();
      await click(page, "换一批");
      expect(new Set([...prev, ...(await wheel.allTextContents())]).size).toBe(
        16,
      );
      await expect(page.locator(".game textarea")).toHaveCount(
        channel === "web" ? 1 : 0,
      );
    },
  );
}
test("life steps and backtracking preserve old endings", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem("playpocket:life-endings", "[0,7]"),
  );
  await page.goto("/web/#life");
  const step = page.locator(".steps [aria-current=step]");
  await expect(step).toContainText("选故事");
  await click(page, "抽取身份");
  await expect(step).toContainText("第一次选择");
  await click(page, "拆开信");
  await expect(step).toContainText("第二次选择");
  await click(page, "上一步");
  await click(page, "拆开信");
  await click(page, "翻开未来");
  await expect(page.locator(".game h3")).toContainText("重温结局");
  await click(page, "换个选择");
  await click(page, "写一本书");
  await expect(page.locator(".game h3")).toContainText("新结局");
  await expect(page.locator(".game summary")).toContainText("3 / 8");
  await click(page, "重新出发");
  await click(page, "上一步");
  await expect(step).toContainText("选故事");
});
test("story paths and collection persist", async ({ page }) => {
  await page.goto("/web/#life");
  for (const [mode, first, lasts] of [
    ["明日来信", "拆开信", ["翻开未来", "写一本书"]],
    ["明日来信", "寄回去", ["种一朵云", "乘船远行"]],
    ["流星之夜", "前往海边", ["捞起月亮", "拾起海螺"]],
    ["流星之夜", "走进森林", ["仰望星空", "点亮提灯"]],
  ] as const) {
    for (const last of lasts) {
      await click(page, mode);
      await click(page, "抽取身份");
      await click(page, first);
      await click(page, last);
      await expect(page.locator(".game h3")).toContainText("结局");
    }
  }
  await page.reload();
  await expect(page.locator("summary")).toContainText("8 / 8");
});
test("daily challenge resumes after practice and reload", async ({ page }) => {
  await page.goto("/web/#idiom");
  await page.locator("form input").fill("画蛇添足");
  await click(page, "提交");
  await expect(page.locator(".line small")).toHaveCount(4);
  await click(page, "自由练习");
  await expect(page.locator(".line")).toHaveCount(1);
  await page.reload();
  await expect(page.locator(".line")).toHaveCount(2);
  await expect(page.locator(".line").first().locator("b")).toHaveText([
    "画",
    "蛇",
    "添",
    "足",
  ]);
});
test("memory levels, completion and personal best", async ({ page }) => {
  await page.goto("/web/#memory");
  await click(page, "12 对");
  await expect(page.locator(".mem button")).toHaveCount(24);
  await click(page, "4 对");
  const cards = page.locator(".mem button");
  const values = new Map<string, number[]>();
  for (let i = 0; i < 8; i += 2) {
    await cards.nth(i).click();
    await cards.nth(i + 1).click();
    for (const n of [i, i + 1]) {
      const face = await cards.nth(n).innerText();
      values.set(face, [...(values.get(face) || []), n]);
    }
    await expect(page.locator(".mem .up")).toHaveCount(0);
  }
  for (const [a, b] of values.values()) {
    if (!(await cards.nth(a).getAttribute("class"))?.includes("matched")) {
      await cards.nth(a).click();
      await cards.nth(b).click();
    }
  }
  await expect(page.getByRole("status")).toContainText("刷新个人纪录");
  await page.reload();
  await click(page, "4 对");
  await expect(page.locator(".hint")).toHaveText(/最佳 · \d+ 步/);
});

test("pitch quiz offers note identification and reviews all five rounds", async ({
  page,
}) => {
  await page.goto("/web/#pitch");
  await click(page, "听音辨名");
  for (let i = 0; i < 5; i++) {
    await click(page, "播放单音");
    await click(page, "C");
    await click(page, i === 4 ? "查看成绩" : "下一题");
  }
  await expect(
    page.locator(".panel p").filter({ hasText: /音名/ }),
  ).toHaveCount(5);
});
test("restore fish inventory and sell old catches", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "playpocket:fish-v1",
      JSON.stringify({
        coins: 8,
        level: 1,
        bag: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        best: [2, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      }),
    ),
  );
  await page.goto("/web/#fishing");
  await click(page, "出售全部");
  await click(page, "升级 · 10 金币");
  await expect(page.getByText(/鱼竿 Lv.2.*金币 0/)).toBeVisible();
});
for (const channel of ["web", "bilibili", "douyin"]) {
  test(
    channel +
      " hides disabled plugins even with old links, favorites and recent history",
    async ({ page }) => {
      await page.addInitScript((ids) => {
        for (const key of ["fav", "recent"])
          localStorage.setItem("playpocket:" + key, JSON.stringify(ids));
      }, hidden);
      await page.goto("/" + channel + "/#party");
      await expect(page.locator("article")).toHaveCount(9);
      await expect(
        page.getByRole("button", { name: "最近玩过", exact: true }),
      ).toHaveCount(0);
      await click(page, "我的收藏");
      await expect(page.locator("article")).toHaveCount(0);
      await click(page, "插件管理");
      await click(page, "全部显示");
      for (const x of catalog.filter((x) => hidden.includes(x.id)))
        await expect(
          page.getByRole("switch", { name: x.name, exact: true }),
        ).toHaveCount(0);
      await click(page, "完成");
      await click(page, "全部");
      for (const id of hidden) {
        await page.goto("/" + channel + "/#" + id);
        await expect(page.locator("article")).toHaveCount(
          channel === "web" ? 38 : 22,
        );
        await expect(page.locator("section.game")).toHaveCount(0);
      }
      if (channel === "web") {
        await page.getByRole("searchbox").fill("骰子壶");
        await expect(page.locator("article")).toHaveCount(0);
      }
    },
  );
}
test("optional multiplayer plugins still work with an explicit operator override", async ({
  page,
}) => {
  await page.route("**/plugins.json", (route) =>
    route.fulfill({ json: { enabled: multiplayer } }),
  );
  await page.goto("/web/#chess");

  await click(page, "e2");
  await click(page, "e4");
  await expect(page.getByText(/黑方走棋/)).toBeVisible();
  await click(page, "悔棋");

  await page.goto("/web/#party");
  await click(page, "真心话");
  await expect(page.locator(".panel h3")).not.toBeEmpty();
  await click(page, "挑战完成");
  await expect(page.locator(".panel")).toContainText("玩家 2");
  await click(page, "大冒险");
  await click(page, "饶恕");
  await expect(page.locator(".panel")).toContainText("玩家 3");
  await page.goto("/web/#dicejar");
  await click(page, "蓝方掷骰");
  await click(page, "红方掷骰");
  await expect(page.locator(".panel h3")).toContainText("对");
  await page.goto("/web/#coins");
  for (const n of [0, 2, 1]) await click(page, n + " 枚");
  await expect(page.locator(".panel p")).toHaveCount(3);
  await page.goto("/web/#roulette");
  await page.getByText("戳一下").waitFor();
  for (let i = 0; i < 6 && (await page.getByText("戳一下").isVisible()); i++)
    await click(page, "戳一下");
  await expect(page.locator(".panel h3")).toContainText("抽中");
  await page.goto("/web/#vote");
  await page.locator(".game textarea").fill("猫还是狗还是猫");
  await click(page, "开始投票");
  for (const [i, s] of ["猫", "狗", "猫"].entries()) {
    if (i > 0) await click(page, "轮到我了");
    await click(page, s);
    if (i === 0) await expect(page.locator(".panel")).not.toContainText("猫");
  }
  await expect(page.locator(".panel p").first()).toContainText(/猫\s*2 票/);
});
test("solo cat care", async ({ page }) => {
  await page.goto("/web/#cybercat");
  await click(page, "布偶猫");
  await click(page, "喂猫");
  await click(page, "逗猫");
  await click(page, "猫猫 PK");
  await click(page, "猫猫打工");
  await page.reload();
  await expect(page.locator(".game")).toContainText("分钟下班");
});
test("local dictionaries, equipment, original spreads, and name templates", async ({
  page,
}) => {
  await page.goto("/web/#word");
  await page.getByLabel("猜词").fill("zzzzz");
  await click(page, "提交");
  await expect(page.getByRole("status")).toContainText("不扣次数");
  await click(page, "7 字母");
  await expect(page.locator(".panel")).toContainText("649");
  await page.goto("/web/#jp");
  await page.locator(".game summary").first().click();
  await page.getByLabel("查语法").fill("あっての");
  await expect(page.locator(".game details")).not.toHaveCount(1);
  await page.goto("/web/#tarot");
  await page.getByLabel("牌阵").selectOption("六芒星");
  await click(page, "抽取牌阵");
  await expect(page.locator(".spread strong")).toHaveCount(7);
  expect(
    new Set(
      (await page.locator(".spread strong").allTextContents()).map(
        (x) => x.split(" · ")[0],
      ),
    ).size,
  ).toBe(7);
  await page.goto("/web/#fadian");
  await page.getByLabel("昵称").fill("测试名");
  await click(page, "开始发癫");
  await expect(page.locator(".panel")).toContainText("测试名");
  await page.goto("/web/#mcfish");
  await click(page, "10 连钓");
  await expect(page.locator(".game")).toContainText("耐久 20 / 30");
  await page.reload();
  await expect(page.locator(".game")).toContainText("今日 10 / 50");
  await click(page, "全部图鉴");
  await expect(page.locator(".bag .panel")).toHaveCount(29);
});

if (process.env.ZBPDATA_ZIP) {
  test("original ZIP, all seven SQLite datasets and original image slots", async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.goto("/web/#pig");
    await page
      .locator(".game input[type=file]")
      .setInputFiles(process.env.ZBPDATA_ZIP!);
    const images = async (n: number) => {
      const imgs = page.locator(".game img.original");
      await expect(imgs).toHaveCount(n);
      await imgs.evaluateAll(async (nodes) =>
        Promise.all(nodes.map((n) => (n as HTMLImageElement).decode())),
      );
    };
    await page.getByLabel("搜索猪猪").fill("1");
    await images(1);
    await click(page, "返回首页");
    await click(page, "全部");
    await expect(page.locator("article")).toHaveCount(solo.length);
    await expect(
      page.locator("article").filter({ hasText: "角色故事机" }),
    ).toHaveCount(0);
    for (const [id, count] of Object.entries({
      kuji: 100,
      hitokoto: 1086,
      funny: 140,
      xhstext: 632,
      cpstory: 419,
      tiangou: 280,
      bookreview: 12253,
    })) {
      await page.goto("/web/#" + id);
      await expect(page.locator(".game")).toContainText(
        "原库共 " + count + " 条",
        { timeout: 15000 },
      );
      await page.locator(".game button.btn").click();
      await expect(page.locator(".game .panel")).not.toBeEmpty();
      if (id === "cpstory") {
        await expect(page.locator(".game .panel")).not.toContainText(
          /<攻>|<受>/,
        );
        await click(page, "再抽一次");
        await expect(page.locator(".game .panel")).not.toBeEmpty();
      }
    }
    await page.goto("/web/#tarot");
    await click(page, "抽三张牌");
    await images(3);
    await page.goto("/web/#poker");
    await click(page, "原版 54 张");
    await click(page, "抽扑克");
    await images(1);
    await page.goto("/web/#today");
    await click(page, "打开今日心情卡");
    await images(1);
    const fortune = page.locator(".game img.original");
    await expect(fortune).toHaveAttribute(
      "alt",
      await page.locator(".game h3").innerText(),
    );
    const report = await fortune.evaluate((node: HTMLImageElement) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 480;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(node, 0, 0);
      const count = (
        x: number,
        y: number,
        w: number,
        h: number,
        white: boolean,
      ) => {
        const data = ctx.getImageData(x, y, w, h).data;
        let total = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (
            white
              ? data[i + 1] > 215 && data[i + 2] > 215
              : data[i] < 90 && data[i + 1] < 90 && data[i + 2] < 90
          )
            total++;
        }
        return total;
      };
      return {
        title: count(69, 80, 142, 39, true),
        body: count(89, 164, 105, 274, false),
      };
    });
    expect(report.title).toBeGreaterThan(40);
    expect(report.body).toBeGreaterThan(100);
    const original = await page
      .locator(".game img.original")
      .evaluate(async (img) =>
        Array.from(
          new Uint8Array(
            await (await fetch((img as HTMLImageElement).src)).arrayBuffer(),
          ).slice(-100),
        ),
      );
    await click(page, "随机换一签");
    await images(1);
    const next = await page
      .locator(".game img.original")
      .evaluate(async (img) =>
        Array.from(
          new Uint8Array(
            await (await fetch((img as HTMLImageElement).src)).arrayBuffer(),
          ).slice(-100),
        ),
      );
    expect(next).not.toEqual(original);
    const themes = page.getByLabel("御签主题");
    await expect(themes.locator("option")).toHaveCount(20);
    for (let i = 1; i < 20; i++) {
      await themes.selectOption({ index: i });
      await images(1);
    }
    await page.goto("/web/#mcfish");
    await click(page, "全部图鉴");
    await images(30);
    await page.goto("/web/#genshin");
    await click(page, "原神十连");
    await expect(
      page.getByRole("button", { name: "保存十连图" }),
    ).toBeVisible();
    await expect(page.locator(".hand canvas")).toHaveAttribute("width", "1920");
    await expect(page.locator(".hand .tile")).toHaveCount(10);
    await expect(page.locator(".reply")).toContainText("五星");
    await page.goto("/web/#wife");
    await expect(page.locator(".game button.on")).toHaveText("原包角色");
    await expect(page.locator(".crop canvas")).toBeVisible();
    await expect(page.locator(".crop canvas")).toHaveAttribute("width", "8");
    await click(page, "提示");
    await expect(page.locator(".crop canvas")).toHaveAttribute("width", "12");
    await page.goto("/web/#curse");
    await click(page, "完整原库");
    await expect(page.locator(".game")).toContainText("骂我 682 条");
    await expect(page.locator(".game")).toContainText("大力骂我 997 条");
    await click(page, "骂我");
    await expect(page.locator(".game blockquote")).not.toBeEmpty();
    await click(page, "大力骂我");
    await expect(page.locator(".game blockquote")).not.toBeEmpty();
    await click(page, "精选");
    await expect(page.locator(".game blockquote")).toHaveCount(0);
    await page.goto("/web/#diana");
    await click(page, "完整原库");
    await expect(page.locator(".game")).toContainText("完整原库共 611 条");
    await click(page, "随机小作文");
    await expect(page.locator(".essay")).not.toBeEmpty();
    await click(page, "发大病");
    await expect(page.locator(".essay")).not.toBeEmpty();
  });
}

import { idioms } from "../src/data";
import { readFile } from "node:fs/promises";
test("emoji riddles accept typed answers and candidate taps", async ({
  page,
}) => {
  await page.goto("/web/#emoji");
  const field = page.getByLabel("谜底");
  const prompt = await page.locator(".game .panel h3").innerText();
  const key = idioms.find((x) => x[2] === prompt)![0];
  await field.fill("猜");
  await click(page, "提交");
  await expect(page.getByRole("status")).toHaveText("请填入四个汉字");
  await field.fill(key);
  await field.press("Enter");
  await expect(page.locator(".panel")).toContainText("答对了！" + key);
  await click(page, "下一题");
  await expect(field).toHaveValue("");
  await click(page, "查看候选");
  await expect(page.locator(".options-list button")).toHaveCount(4);
  await page.locator(".options-list button").first().click();
  await expect(page.getByRole("button", { name: "下一题" })).toBeVisible();
  for (const channel of ["bilibili", "douyin"]) {
    await page.goto("/" + channel + "/#emoji");
    const awaitedPrompt = await page.locator(".game .panel h3").innerText();
    const answer = idioms.find((x) => x[2] === awaitedPrompt)![0];
    const pad = page.locator(".keys");
    for (const c of answer)
      await pad
        .getByRole("button", { name: c, exact: true, disabled: false })
        .first()
        .click();
    await click(page, "退一格");
    await expect(page.getByRole("button", { name: "提交" })).toBeDisabled();
    await pad
      .getByRole("button", { name: answer[3], exact: true, disabled: false })
      .first()
      .click();
    await click(page, "提交");
    await expect(page.locator(".panel")).toContainText("答对了！" + answer);
  }
});
test("daily card remains stable, random signs differ, lots are unique", async ({
  page,
}) => {
  await page.goto("/web/#today");
  const ink = page.waitForResponse((response) =>
    /\/fortune\/\d+\.png$/.test(response.url()),
  );
  await click(page, "打开今日心情卡");
  expect((await ink).ok()).toBeTruthy();
  const sign = page.locator(".game h3"),
    first = await sign.innerText();
  const image = page.locator(".game img.original");
  await expect(image).toHaveAttribute("alt", first);
  const firstImage = await image.getAttribute("src");
  const download = page.waitForEvent("download");
  await click(page, "保存签图");
  const png = await (await download).path();
  expect(
    "data:image/png;base64," +
      (await import("node:fs")).readFileSync(png).toString("base64"),
  ).toBe(firstImage);
  const drawn = new Set([first]);
  for (let i = 0; i < 5; i++) {
    await click(page, "随机换一签");
    drawn.add(await sign.innerText());
    await expect(image).toHaveAttribute("alt", await sign.innerText());
    expect(await image.getAttribute("src")).not.toBe(firstImage);
  }
  expect(drawn.size).toBe(6);
  await click(page, "回到今日签");
  await expect(sign).toHaveText(first);
  await expect(image).toHaveAttribute("src", firstImage!);
  await click(page, "随机换一签");
  await page.reload();
  await click(page, "打开今日心情卡");
  await expect(sign).toHaveText(first);
  await page.goto("/web/#lots");
  await click(page, "数字 1–100");
  await click(page, "抽下一项");
  await click(page, "全部抽出");
  const list = (await page.locator(".panel p").last().innerText()).split(" → ");
  expect(new Set(list).size).toBe(100);
  await click(page, "画什么");
  await expect(page.locator(".panel")).toContainText("0 / 14");
});
test("poster and photo preview changes survive PNG export", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 820 });
  const canvas = page.locator("canvas");
  const preview = () =>
    canvas.evaluate(async (c) => {
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      );
      return (c as HTMLCanvasElement).toDataURL();
    });
  async function checkDownload() {
    const expected = await preview();
    const pending = page.waitForEvent("download");
    await click(page, "下载 PNG");
    const file = await (await pending).path();
    expect((await readFile(file)).toString("base64")).toEqual(
      expected.split(",")[1],
    );
  }
  await page.goto("/web/#poster");
  const pictures = new Set<string>();
  for (const t of [
    "樱花信笺",
    "暮色海岸",
    "星夜",
    "薄荷方格",
    "复古票根",
    "纯色",
  ]) {
    await click(page, t);
    pictures.add(await preview());
  }
  expect(pictures.size).toBe(6);
  await page.getByLabel("画布比例").selectOption("横版 16:9");
  await page.getByLabel("文字效果").selectOption("描边");
  await page.getByLabel("输入文字").fill("春日漫游\n去看花开");
  await expect(canvas).toHaveAttribute("width", "1280");
  await checkDownload();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(375);
  const img = await page.screenshot({
    clip: { x: 0, y: 0, width: 270, height: 180 },
  });
  await page.goto("/web/#photo");
  await page
    .getByLabel("选择图片")
    .setInputFiles({ name: "sample.png", mimeType: "image/png", buffer: img });
  await expect(canvas).toHaveAttribute("width", "270");
  const original = await preview(),
    effects = new Set<string>();
  const select = page.getByLabel("滤镜");
  for (const label of await select.locator("option").allTextContents()) {
    await select.selectOption(label);
    effects.add(await preview());
  }
  expect(effects.size).toBe(11);
  await click(page, "旋转");
  await click(page, "上下翻转");
  await page.getByLabel("边框").selectOption("拍立得");
  await page.getByLabel("亮度").press("ArrowRight");
  await expect(canvas).toHaveAttribute("height", "270");
  await checkDownload();
  await click(page, "重置");
  expect(await preview()).toEqual(original);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
});
