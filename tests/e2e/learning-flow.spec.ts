import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("parent can configure a pack and child can finish its three tasks", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "今天，去哪里探险？" })).toBeVisible();
  await expect(page.getByLabel("A4 探索包实时预览")).toContainText("恐龙 · 逻辑推理卡");

  await page.getByRole("button", { name: /手机上玩/ }).click();

  for (let index = 0; index < 3; index += 1) {
    await page.getByRole("button", { name: /^A/ }).click();
    await page.getByRole("button", {
      name: index === 2 ? /看看今天的成果/ : /下一个任务/,
    }).click();
  }

  await expect(page.getByRole("heading", { name: "找到 3 / 3 条线索" })).toBeVisible();
  const stored = await page.evaluate(() => ({
    sessions: JSON.parse(localStorage.getItem("aimake_learning_sessions_v1") || "[]"),
    kits: JSON.parse(localStorage.getItem("aimake_printable_kits_v1") || "[]"),
  }));
  expect(stored.sessions).toHaveLength(1);
  expect(stored.sessions[0]).toMatchObject({
    ageGroup: "6-7 岁",
    skill: "逻辑力",
    interest: "恐龙",
    total: 3,
    source: "curated",
  });
  expect(stored.kits).toHaveLength(1);
});

test("age, format and theme each change the printable content", async ({ page }) => {
  const preview = page.getByLabel("A4 探索包实时预览");

  await page.getByRole("button", { name: "4-5 岁" }).click();
  await page.getByRole("button", { name: /找一找.*观察寻宝单/ }).click();
  await page.getByRole("button", { name: /太空/ }).last().click();
  await expect(preview).toContainText("太空 · 观察寻宝单");
  await expect(preview).toContainText("在家里找 2 个符合线索的东西");

  await page.getByRole("button", { name: "8-9 岁" }).click();
  await expect(preview).toContainText("在家里找 3 个符合线索的东西");
  await expect(preview).toContainText("月球基地");
});

test("saved packs can be reopened and deleted", async ({ page }) => {
  await page.getByRole("button", { name: "收进任务夹" }).click();
  await expect(page.getByRole("heading", { name: "任务夹" })).toBeVisible();
  await page.getByRole("button", { name: /重新打开/ }).click();
  await expect(page.getByText("已重新打开这份探索包")).toBeVisible();
  await page.getByRole("button", { name: /删除 恐龙 · 逻辑推理卡/ }).click();
  await expect(page.getByRole("heading", { name: "任务夹" })).toBeHidden();
});

test("mobile layout does not create horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.getByRole("heading", { name: "今天，去哪里探险？" })).toBeVisible();
  const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(hasOverflow).toBe(false);
});

test("generation endpoint validates choices and keeps legacy skill support", async ({ request }) => {
  const invalid = await request.post("/api/generate-cards", {
    data: { ageGroup: "adult", format: "exam", interest: "tracking" },
  });
  expect(invalid.status()).toBe(400);
  await expect(invalid.json()).resolves.toEqual({ error: "请选择有效的年龄、玩法和兴趣主题。" });

  const legacy = await request.post("/api/generate-cards", {
    data: { ageGroup: "6-7 岁", skill: "数感", interest: "动物" },
  });
  expect(legacy.ok()).toBe(true);
  await expect(legacy.json()).resolves.toMatchObject({ format: "number-route", skill: "数感", interest: "动物" });
});
