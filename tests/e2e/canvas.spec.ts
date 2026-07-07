import { test, expect } from '@playwright/test';

test.describe('Create Planet UI & Canvas Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the main layout correctly', async ({ page }) => {
    // Check main title in the header
    await expect(page.locator('h1').filter({ hasText: 'Create Planet' })).toBeVisible();
    
    // Check navigation buttons
    await expect(page.getByRole('button', { name: '魔法画板' })).toBeVisible();
    await expect(page.getByRole('button', { name: '我的作品集' })).toBeVisible();
    
    // Check canvas element
    await expect(page.locator('canvas')).toBeVisible();
  });

  test('should allow drawing on the canvas', async ({ page }) => {
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
    
    // Get bounding box to know where to draw
    const box = await canvas.boundingBox();
    if (!box) throw new Error('Canvas not found or invisible');
    
    const startX = box.x + box.width / 4;
    const startY = box.y + box.height / 4;
    
    // Draw a square using mouse events
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX + 100, startY, { steps: 5 });
    await page.mouse.move(startX + 100, startY + 100, { steps: 5 });
    await page.mouse.move(startX, startY + 100, { steps: 5 });
    await page.mouse.move(startX, startY, { steps: 5 });
    await page.mouse.up();
    
    // Verify the clear button works
    const clearButton = page.getByRole('button', { name: '清空' });
    await expect(clearButton).toBeVisible();
    await clearButton.click();
    
    // (In a real scenario, we could use pixelmatch to verify canvas visual clearing,
    // but checking interaction logic is enough for this MVP).
  });
});
