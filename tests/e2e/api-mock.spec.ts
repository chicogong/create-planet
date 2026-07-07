import { test, expect } from '@playwright/test';

test.describe('Create Planet API Mock Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Mock the generate-image API
    await page.route('/api/generate-image', async route => {
      // Create a tiny 1x1 base64 transparent pixel to represent the generated image
      const fakeBase64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ imageUrl: fakeBase64 })
      });
    });

    // Mock the generate-story API
    await page.route('/api/generate-story', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ story: "这是一个被无头浏览器 Mock 的睡前童话测试故事。\nThis is a mocked bedtime story for headless browser testing." })
      });
    });

    await page.goto('/');
  });

  test('should generate image and story using mocked APIs', async ({ page }) => {
    // Draw something to enable generation
    const canvas = page.locator('canvas');
    const box = await canvas.boundingBox();
    if (!box) throw new Error('Canvas not found');
    
    await page.mouse.move(box.x + 50, box.y + 50);
    await page.mouse.down();
    await page.mouse.move(box.x + 100, box.y + 100, { steps: 5 });
    await page.mouse.up();

    // Fill in a prompt
    const textarea = page.locator('textarea[placeholder*="施加魔法咒语"]');
    await textarea.fill('一只吃测试代码的小怪兽');

    // Click Generate Image
    const generateBtn = page.getByRole('button', { name: '施展魔法 (生图)' });
    await generateBtn.click();

    // Verify loading state appears and disappears
    await expect(generateBtn).toBeDisabled();
    
    // Once the mock resolves, the '魔法生成结果' should appear
    await expect(page.locator('h3').filter({ hasText: '魔法生成结果' })).toBeVisible({ timeout: 5000 });

    // Click Generate Story
    const storyBtn = page.getByRole('button', { name: '编写童话 (故事)' });
    await storyBtn.click();

    // Verify the mocked story text appears
    await expect(page.locator('text=被无头浏览器 Mock 的睡前童话')).toBeVisible({ timeout: 5000 });
  });
});
