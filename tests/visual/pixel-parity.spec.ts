import { expect, test } from '@playwright/test';

test('startup surface visual baseline', async ({ page }) => {
  await page.addInitScript(() => {
    const requestAnimationFrame = window.requestAnimationFrame.bind(window);
    let frameCount = 0;
    window.requestAnimationFrame = (callback: FrameRequestCallback) => {
      if (frameCount > 1) {
        return 0;
      }
      frameCount += 1;
      return requestAnimationFrame(callback);
    };
  });
  await page.goto('/');
  await page.locator('#loadScreen').waitFor({ state: 'detached' });
  await page.locator('#uiCanvas').waitFor({ state: 'visible' });
  await expect(page).toHaveScreenshot('startup.png', {
    animations: 'disabled',
    mask: [page.locator('#debug'), page.locator('#players')],
  });
});
