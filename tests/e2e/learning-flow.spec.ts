import { expect, test } from "@playwright/test";

test("parent can create and child can complete a curated task", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /把孩子喜欢的世界/ })).toBeVisible();
  await page.getByRole("button", { name: "生成我的学习任务" }).click();

  await expect(page.getByText("适龄精选任务")).toBeVisible();
  await expect(page.getByRole("heading", { name: "恐龙探索任务" })).toBeVisible();
  await page.getByRole("button", { name: /孩子马上玩/ }).click();

  for (let index = 0; index < 4; index += 1) {
    await page.getByRole("button", { name: /^A/ }).click();
    await page.getByRole("button", {
      name: index === 3 ? /看看今天的成果/ : /下一个任务/,
    }).click();
  }

  await expect(page.getByRole("heading", { name: /找到 \d \/ 4 条线索/ })).toBeVisible();
  const sessions = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("aimake_learning_sessions_v1") || "[]"),
  );
  expect(sessions).toHaveLength(1);
  expect(sessions[0]).toMatchObject({
    ageGroup: "6-7 岁",
    skill: "逻辑力",
    interest: "恐龙",
    total: 4,
    source: "curated",
  });
  expect(sessions[0].id).toEqual(expect.any(String));
});

test("generation endpoint rejects values outside the product choices", async ({ request }) => {
  const response = await request.post("/api/generate-cards", {
    data: { ageGroup: "adult", skill: "考试", interest: "tracking" },
  });

  expect(response.status()).toBe(400);
  await expect(response.json()).resolves.toEqual({ error: "请选择有效的年龄、能力和兴趣主题。" });
});
