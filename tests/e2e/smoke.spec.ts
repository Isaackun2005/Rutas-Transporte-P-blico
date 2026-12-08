import { test, expect } from '@playwright/test';

test('la aplicación carga sin errores', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('body')).toBeVisible();
});