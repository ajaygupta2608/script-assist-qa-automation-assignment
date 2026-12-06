import { test, expect } from '../../src/fixtures';

test.describe('cart (corrected from the flaky PR)', () => {
  test.use({ role: 'standard' });

  test('adding an item updates the cart badge @smoke', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.expectCartCount(1);
  });

  test('cart shows the price of the added item @regression', async ({
    inventoryPage,
    cartPage,
    page,
  }) => {
    await inventoryPage.goto();
    const price = await inventoryPage.priceOf('Sauce Labs Backpack');
    await inventoryPage.addToCart('Sauce Labs Backpack');

    await cartPage.goto();
    await cartPage.expectItemCount(1);
    await expect(page.getByTestId('inventory-item-price')).toHaveText(price);
  });

  test('checkout step opens from the cart @regression', async ({
    inventoryPage,
    cartPage,
    page,
  }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Backpack');

    await cartPage.goto();
    await cartPage.checkout();
    await expect(page).toHaveURL(/checkout-step-one/);
  });
});
