import { expect, test } from '@playwright/test';

test('CSV import opens the dashboard view with imported data', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('CSV file').setInputFiles({
    name: 'nov.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(
      'Reference,Activity,Amount,Status,Date\nINV_000201,Imported Coffee,$18.40,pending,2026-11-20\nINV_000202,Client Refund,"1,250.00",completed,2026-11-21',
    ),
  });
  await page.getByRole('button', { name: 'Import' }).click();

  await expect(page).toHaveURL(/\/imported-dashboard/);
  await expect(page.getByRole('heading', { name: 'Imported Dashboard' })).toBeVisible();
  await expect(page.getByText('2 transactions from nov.csv')).toBeVisible();
  await expect(page.getByText('INV_000201')).toBeVisible();
  await expect(page.getByText('Imported Coffee')).toBeVisible();
});
