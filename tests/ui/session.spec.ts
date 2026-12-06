import { test, expect } from '../../src/fixtures';

test.describe('standard role', () => {
  test.use({ role: 'standard' });

  test('starts logged in and can open a protected page @smoke', async ({ inventoryPage, page }) => {
    await inventoryPage.goto();
    await expect(page).toHaveURL(/inventory/);
    await expect(inventoryPage.items).toHaveCount(6);
  });
});
