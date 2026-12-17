import { expect, test, type Locator } from "@playwright/test";

async function fits(target: Locator) {
  await expect(target).toBeVisible();
  await expect
    .poll(() =>
      target.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.top >= 0 &&
          r.left >= 0 &&
          r.bottom <= innerHeight &&
          r.right <= innerWidth
        );
      }),
    )
    .toBe(true);
}

test("Toy fits a changing video sheet and keeps casts and answers", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.setViewportSize({ width: 430, height: 900 });
  await page.route("**/sheet.html", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<style>iframe{position:fixed;bottom:0;left:0;border:none}</style><iframe width="320" height="320" src="/bilibili/"></iframe>',
    }),
  );
  await page.goto("/sheet.html");
  const app = page.frameLocator("iframe");
  const resize = (width: number, height: number) =>
    page.locator("iframe").evaluate(
      (el, [w, h]) => {
        el.style.width = w + "px";
        el.style.height = h + "px";
      },
      [width, height],
    );
  for (const [w, h] of [
    [320, 320],
    [375, 375],
    [430, 466],
    [390, 422],
  ]) {
    await resize(w, h);
    await fits(app.locator(".hero .btn"));
    await fits(app.locator(".open").nth(2));
    await expect(app.locator(".random")).toBeInViewport({ ratio: 1 });
    expect(
      await app
        .locator(".random")
        .evaluate(
          (el) =>
            el.getBoundingClientRect().bottom <=
            document.querySelector(".wave-wrap")!.getBoundingClientRect().top,
        ),
    ).toBe(true);
  }
  await resize(320, 320);
  await app.locator(".hero .btn").click();
  const cast = app.getByRole("button", { name: "钓鱼", exact: true });
  await fits(cast);
  await cast.click();
  await resize(390, 844);
  await expect(app.locator("#site-header")).toBeVisible();
  await expect(app.locator(".game")).toContainText("今日 1 / 50");
  await resize(320, 320);
  await expect(app.locator("#site-header")).toBeHidden();
  await fits(cast);
  await expect(app.locator(".game")).toContainText("今日 1 / 50");
  await app.getByText("返回首页").click();
  await app.getByLabel("插件管理").click();
  const done = app.getByRole("button", { name: "完成" });
  await fits(done);
  await app.getByRole("switch").last().click();
  await fits(done);
  await done.click();
  await app.getByRole("button", { name: "表情猜谜", exact: true }).click();
  const key = app.locator(".keys button").first();
  await fits(app.locator(".keys").first());
  await fits(app.getByRole("button", { name: "提交" }));
  const char = await key.innerText();
  await key.click();
  await resize(390, 844);
  await expect(app.locator(".line b").first()).toHaveText(char);
  await resize(320, 320);
  await expect(key).toBeDisabled();
  await app.getByText("返回首页").click();
  await app.getByRole("button", { name: "翻牌记忆", exact: true }).click();
  await fits(app.locator(".mem"));
  await app.getByText("12 对", { exact: true }).click();
  await fits(app.locator(".mem"));
  expect(errors).toEqual([]);
});

test("all Toy plugins open at 320px with a reachable sticky return button", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 320 });
  await page.goto("/bilibili/");
  await page.getByRole("button", { name: "全部", exact: true }).click();
  const games = page.locator(".open");
  await expect(games).toHaveCount(22);
  for (const card of await games.all()) {
    const name = await card.getAttribute("aria-label");
    await card.click();
    await expect(page.locator(".short-title")).toHaveText(name!);
    await expect(page.locator(".game > :nth-child(2)")).toBeVisible();
    expect(
      await page.evaluate(() =>
        [document.documentElement, document.querySelector(".game")!]
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.tagName),
      ),
      name!,
    ).toEqual([]);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    const back = page.getByText("返回首页");
    await fits(back);
    await back.click();
  }
});
