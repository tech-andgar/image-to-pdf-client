import { expect, test } from '@playwright/test';

test('page loads and shows upload area', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/imagen|pdf|image/i);
  await expect(page.getByRole('button', { name: /seleccionar imágenes/i })).toBeVisible();
});

test('upload area click opens file picker', async ({ page }) => {
  await page.goto('/');
  const uploadBtn = page.getByRole('button', { name: /seleccionar imágenes/i });
  await expect(uploadBtn).toBeEnabled();
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    uploadBtn.click(),
  ]);
  expect(fileChooser).toBeTruthy();
});
