import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
const poems: { no: number; sakusya: string }[] = JSON.parse(
  readFileSync("src/packs/poems.json", "utf8"),
);

for (const channel of ["bilibili", "douyin"]) {
  test(
    channel + " pixel quiz stays local and capped on a half screen",
    async ({ page, baseURL }) => {
      await page.setViewportSize({ width: 375, height: 375 });
      const external: string[] = [];
      await page.route("**/*", (route) => {
        const url = route.request().url();
        if (url.startsWith(baseURL + "/")) return route.continue();
        external.push(url);
        return route.abort();
      });
      const img = page.waitForResponse((r) => r.url().includes("/hyaku/"));
      await page.goto("/" + channel + "/#wife");
      const src = await img;
      expect(src.ok()).toBe(true);
      const answer = poems.find((x) =>
        src.url().endsWith("/" + x.no + ".jpg"),
      )!.sakusya;
      const canvas = page.locator(".crop canvas");
      const choices = page.locator(
        channel === "douyin" ? ".choices button" : ".choices span",
      );
      await expect(canvas).toBeVisible();
      await expect(canvas).toHaveAttribute("width", "8");
      await expect(choices).toHaveCount(0);
      await expect(page.locator(".game input")).toHaveCount(
        channel === "douyin" ? 0 : 1,
      );
      await page.getByText("查看候选", { exact: true }).click();
      await expect(choices).toHaveCount(4);
      await expect(choices.last()).toBeInViewport({ ratio: 1 });
      const bad = choices.filter({
        hasNotText: new RegExp("^" + answer + "$"),
      });
      await expect(bad).toHaveCount(3);
      async function attempt(i: number) {
        if (channel === "douyin") return bad.nth(i).click();
        const input = page.getByLabel("角色名");
        await input.fill((await bad.nth(i).innerText()).trim());
        await input.press("Enter");
      }
      if (channel === "bilibili") {
        await choices.first().click();
        await expect(page.getByLabel("角色名")).toHaveValue("");
        await expect(page.getByText("提交", { exact: true })).toBeDisabled();
      }
      await attempt(0);
      if (channel === "douyin") await expect(bad.first()).toBeDisabled();
      await expect(canvas).toHaveAttribute("width", "12");
      await page.getByText("提示", { exact: true }).click();
      await expect(canvas).toHaveAttribute("width", "16");
      await attempt(1);
      await expect(canvas).toHaveAttribute("width", "24");
      await expect(page.getByText("已达上限", { exact: true })).toBeDisabled();
      const pixels = () =>
        canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
      const finalPixels = await pixels();
      await attempt(2);
      await expect(page.getByRole("status")).toContainText(
        "机会用完了 · " + answer,
      );
      expect(await pixels()).toBe(finalPixels);
      await expect(canvas).toBeHidden();
      const reveal = page.locator(".crop img");
      await expect(reveal).toBeVisible();
      expect(
        await reveal.evaluate(async (e: HTMLImageElement) => {
          await e.decode();
          return e.naturalWidth;
        }),
      ).toBeGreaterThan(24);
      await expect(choices).toHaveCount(0);
      await page.getByText("下一题", { exact: true }).click();
      await expect(canvas).toBeVisible();
      await expect(canvas).toHaveAttribute("width", "8");
      await expect(choices).toHaveCount(0);
      expect(external).toEqual([]);
    },
  );
}
test("web pixel quiz reveals the artwork after time runs out", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/web/#wife");
  const canvas = page.locator(".crop canvas");
  await expect(canvas).toBeVisible();
  const input = page.getByLabel("角色名");
  await input.fill("不知道");
  await page.getByText("提交", { exact: true }).click();
  await expect(canvas).toHaveAttribute("width", "12");
  await page.clock.fastForward(121000);
  await expect(page.getByRole("status")).toContainText("时间到");
  await expect(canvas).toBeHidden();
  await expect(page.locator(".crop img")).toBeVisible();
  await expect(canvas).toHaveAttribute("width", "12");
  await expect(page.locator(".choices button")).toHaveCount(0);
});
