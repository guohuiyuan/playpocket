import { test, expect, type Page } from "@playwright/test";
const click = (p: Page, s: string) =>
  p.getByRole("button", { name: s, exact: true }).click({ timeout: 5000 });
test.beforeEach(({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
});
for (const channel of ["web", "bilibili", "douyin"]) {
  test(channel + " offline additions", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    const open = (s: string) => page.goto("/" + channel + "/#" + s);
    await open("emojimix");
    const image = page.locator(".game img");
    await image.evaluate((i: HTMLImageElement) => i.decode());
    const prev = await image.getAttribute("src");
    await click(page, "随机组合");
    await expect(image).not.toHaveAttribute("src", prev!);
    await image.evaluate((i: HTMLImageElement) => i.decode());
    await open("hyaku");
    await page.getByLabel("歌牌编号").selectOption("99");
    await expect(page.locator(".poem")).toContainText("順徳院");
    await click(page, "对下句");
    await page.locator(".answers button").first().click();
    await expect(page.getByRole("status")).toBeVisible();
    await open("wife");
    const portrait = page.locator(".crop canvas");
    await expect(portrait).toHaveAttribute("width", "8");
    await expect(page.locator(".choices button")).toHaveCount(0);
    await click(page, "提示");
    await expect(portrait).toHaveAttribute("width", "12");
    await click(page, "提示");
    await expect(portrait).toHaveAttribute("width", "16");
    await click(page, "提示");
    await expect(portrait).toHaveAttribute("width", "24");
    await expect(page.getByRole("button", { name: "已达上限" })).toBeDisabled();
    await click(page, "查看候选");
    await expect(
      page.locator(channel === "douyin" ? ".choices button" : ".choices span"),
    ).toHaveCount(4);
    await click(page, "收起候选");
    await expect(page.locator(".choices button")).toHaveCount(0);
    await click(page, "跳过");
    await expect(
      page.getByRole("button", { name: "提示", exact: true }),
    ).toBeEnabled();
    await expect(portrait).toHaveAttribute("width", "8");
    await open("shindan");
    await click(page, "异世界转生");
    await click(page, "开始测定");
    const text = await page.locator(".panel h3").innerText();
    await click(page, "开始测定");
    await expect(page.locator(".panel h3")).toHaveText(text);
    await open("moyucalendar");
    const canvas = page.locator(".game canvas");
    const before = await canvas.evaluate((c: HTMLCanvasElement) =>
      c.toDataURL(),
    );
    expect(before.length).toBeGreaterThan(5000);
    await page.getByLabel("发薪日").selectOption("27");
    expect(
      await canvas.evaluate(
        (c: HTMLCanvasElement, old) => c.toDataURL() !== old,
        before,
      ),
    ).toBeTruthy();
    if (channel === "web") {
      const down = page.waitForEvent("download");
      await click(page, "下载日历");
      await down;
      await open("genshin");
      await click(page, "五星卡池");
      await click(page, "原神十连");
      await expect(page.locator(".hand .star5")).toHaveCount(10);
      await click(page, "收藏图鉴");
      await click(page, "角色");
      await expect(page.locator(".hand>div")).toHaveCount(48);
      await open("diana");
      await click(page, "我的");
      await page.getByLabel("我的小作文").fill("小作文存档测试");
      await click(page, "保存到本机");
      await page.reload();
      await click(page, "我的");
      await click(page, "随机小作文");
      await expect(page.locator(".essay")).toHaveText("小作文存档测试");
    }
  });
}
test("private fish shop and workshop preserve old inventory", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/web/");
  await page.evaluate(() =>
    localStorage.setItem(
      "playpocket:mcfish-v1",
      JSON.stringify({
        life: 4,
        coins: 80000,
        bag: { 木竿: 4, 净化书: 1, 宝藏诅咒: 1, 海草: 3, 唱片: 2, 鳕鱼: 4 },
      }),
    ),
  );
  await page.goto("/web/#mcfish");
  await click(page, "查看木竿");
  await click(page, "消耗此竿修复");
  await expect(page.locator(".game")).toContainText("耐久 28 / 30");
  await click(page, "工坊");
  await click(page, "净化");
  await expect(page.locator(".notice")).toContainText("消除");
  await page.getByRole("button", { name: /全部合成/ }).click();
  await expect(page.locator(".notice")).toContainText("合成 1 组");
  await click(page, "商店");
  await click(page, "购买木竿");
  await page.getByLabel("交易数量").selectOption("2");
  await page.getByRole("button", { name: /确认购买/ }).click();
  await expect(page.locator(".notice")).toContainText("购入木竿 × 2");
  await click(page, "背包");
  await page.getByRole("button", { name: /出售所有垃圾/ }).click();
  await click(page, "查看鳕鱼");
  await page.getByLabel("交易数量").selectOption("2");
  await page.getByRole("checkbox", { name: "消耗唱片，卖价翻倍" }).check();
  await page.getByRole("button", { name: /确认卖出/ }).click();
  await click(page, "规则");
  await expect(page.locator(".instructions")).toContainText("当前装备概率明细");
  await page.reload();
  await expect(page.locator(".game")).toContainText("耐久 28");
  const state = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("playpocket:mcfish-v1")!),
  );
  expect(state.bag.鳕鱼).toBe(2);
  expect(state.bag.海草).toBe(0);
  expect(state.bag.唱片).toBe(1);
  expect(state.bag.木竿).toBe(2);
});
