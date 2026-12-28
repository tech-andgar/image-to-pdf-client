import { fileURLToPath } from 'node:url';
import * as path from 'node:path';
import { expect, test } from '@playwright/test';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURE = path.join(__dirname, 'fixtures/sample.jpg');

test.describe('image to PDF flow', () => {
  test('upload image shows preview and export section', async ({ page }) => {
    await page.goto('/');

    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(FIXTURE);

    // Preview grid should appear with decoded image
    const img = page.locator('img[alt]').first();
    await expect(img).toBeVisible({ timeout: 10000 });
    const naturalWidth = await img.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(naturalWidth, 'preview image failed to decode').toBeGreaterThan(0);

    // Export section should appear
    await expect(page.getByText(/exportar a pdf/i)).toBeVisible({ timeout: 10000 });
  });

  test('export button triggers download', async ({ page }) => {
    await page.goto('/');

    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(FIXTURE);

    await expect(page.getByText(/exportar a pdf/i)).toBeVisible({ timeout: 10000 });

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 20000 }),
      page.getByRole('button', { name: /descargar/i }).click(),
    ]);

    expect(download.suggestedFilename()).toMatch(/\.pdf$/);
  });
});
