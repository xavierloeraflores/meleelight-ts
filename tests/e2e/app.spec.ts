import { expect, test } from '@playwright/test';

test('loads the game surface', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#display')).toBeVisible();
  await expect(page.locator('#uiCanvas')).toBeVisible();
  await expect(page.locator('#topButtonContainer')).toBeVisible();
});

test('debug toggle reveals player panels', async ({ page }) => {
  await page.goto('/');
  await page.locator('#debugButton').click();
  await expect(page.locator('#players')).toBeVisible();
});
