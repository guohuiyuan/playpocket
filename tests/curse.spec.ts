import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const excerpts: Record<"min" | "max", string[]> = JSON.parse(
  readFileSync("src/packs/curse.json", "utf8"),
);
test("curse draws both original levels without repetition, responds only on request and clears on switch", async ({
  page,
}) => {
  const errors: string[] = [],
    external: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (!r.url().startsWith("http://127.0.0.1:4173/")) external.push(r.url());
  });
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/web/#curse");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const quote = page.locator(".game blockquote");
  await expect(page.locator(".game h1")).toHaveText("骂人反击");
  await expect(quote).toHaveCount(0);
  for (const [action, lines] of [
    ["骂我", excerpts.min],
    ["大力骂我", excerpts.max],
  ] as const) {
    const seen: string[] = [];
    for (let i = 0; i < lines.length; i++) {
      await click(action);
      seen.push((await quote.textContent())!);
    }
    expect(new Set(seen)).toEqual(new Set(lines));
    await click(action);
    expect(await quote.textContent()).not.toEqual(seen.at(-1));
  }
  await click("收起语录");
  await expect(quote).toHaveCount(0);
  await page.locator(".game summary").click();
  const input = page.getByLabel("对插件说一句话");
  await input.fill("今天天气不错");
  await click("回应我");
  await expect(page.locator(".quip")).toContainText("没触发反击");
  await input.fill("有点烦你");
  await input.press("Enter");
  await expect(page.locator(".quip small")).toHaveText("关键词反击");
  expect(excerpts.max).toContain(await quote.textContent());
  await expect(input).toHaveValue("");
  await click("完整原库");
  await expect(quote).toHaveCount(0);
  await expect(page.getByRole("button", { name: "在线读取" })).toBeVisible();
  await click("精选");
  await expect(quote).toHaveCount(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});
for (const channel of ["bilibili", "douyin"])
  test(channel + " hides curse from direct links", async ({ page }) => {
    await page.goto("/" + channel + "/#curse");
    await expect(page.locator("article")).toHaveCount(9);
    await expect(page.locator(".game")).toHaveCount(0);
  });
