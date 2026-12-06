import { test, expect } from '../../src/fixtures';

test.describe('performance glitch user', () => {
  test.use({ role: 'performance_glitch' });

  test('can open inventory and buy an item despite slow responses @regression', async ({
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    test.slow(); // triples this test's timeout only; global config is unchanged

    await inventoryPage.goto();
    await expect(inventoryPage.items).toHaveCount(6);

    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.expectCartCount(1);

    await cartPage.goto();
    await cartPage.checkout();
    await checkoutPage.fillDetails('Slow', 'User', '12345');
    await checkoutPage.finish();
    await checkoutPage.expectOrderComplete();
  });
});
