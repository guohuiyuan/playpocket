import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const files: string[] = JSON.parse(
  readFileSync("src/packs/wives.json", "utf8"),
);
test("Wife daily result, favorites and shared offline gallery", async ({
  page,
}) => {
  const file = process.env.ZBPWIFE_ZIP;
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("https://raw.githubusercontent.com/**", (route) => {
    if (file) errors.push("unexpected network");
    const path =
      "wives/" +
      decodeURIComponent(
        new URL(route.request().url()).pathname.split("/").pop()!,
      );
    if (!files.includes(path.slice(6))) errors.push(path);
    return route.fulfill({ path: "public/spring-mobile.webp" });
  });
  const click = async (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.goto("/web/#dailywife");
  if (file) {
    await page.locator(".game input[type=file]").setInputFiles(file);
    await expect(page.locator(".game label")).toContainText("516 张");
  }
  await click("抽今日角色");
  const photo = page.locator(".game figure img");
  await photo.evaluate((img: HTMLImageElement) => img.decode());
  const caption = page.locator(".game figcaption");
  const today = await caption.innerText();
  await click("收藏角色");
  await click("随机换一位");
  await expect(caption).not.toHaveText(today);
  await click("回到今日");
  await expect(caption).toHaveText(today);
  await page.goto("/web/#wife");
  if (!file) await click("Wife 图库");
  await expect(page.locator(".game button.on")).toHaveText("Wife 图库");
  const canvas = page.locator(".crop canvas");
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute("width", "8");
  await expect(page.locator(".choices button")).toHaveCount(0);
  for (const size of ["12", "16", "24"]) {
    await click("提示");
    await expect(canvas).toHaveAttribute("width", size);
  }
  await expect(page.getByText("已达上限", { exact: true })).toBeDisabled();
  await expect(page.locator(".clues .stats")).toContainText("剩 3 次");
  await page.getByLabel("角色名").fill("暂时猜不出");
  await click("提交");
  await expect(canvas).toHaveAttribute("width", "24");
  await expect(page.locator(".clues .stats")).toContainText("剩 2 次");
  await click("跳过");
  await expect(canvas).toHaveAttribute("width", "8");
  await expect(page.getByText("提示", { exact: true })).toBeEnabled();
  await click("查看候选");
  const choices = page.locator(".choices button");
  await expect(choices).toHaveCount(4);
  await choices.first().click();
  await expect(page.getByRole("status")).toContainText(/答对了|猜错了/);
  if (await canvas.isVisible()) {
    await expect(choices.first()).toBeDisabled();
    await expect(canvas).toHaveAttribute("width", "12");
  } else {
    await expect(page.locator(".crop img")).toBeVisible();
  }
  await page.goto("/web/#dailywife");
  await click("抽今日角色");
  await expect(caption).toHaveText(today);
  await expect(page.getByText("取消收藏", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
