import { test, expect } from '../../src/fixtures';

test.describe('inventory', () => {
  test.use({ role: 'standard' });

  test('products can be sorted by price low to high @regression', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.sortBy('lohi');

    const prices = await inventoryPage.prices.allTextContents();
    const numbers = prices.map((p) => Number(p.replace('$', '')));
    const sorted = [...numbers].sort((a, b) => a - b);

    expect(numbers).toEqual(sorted);
  });

  test('items can be added to and removed from the cart @smoke', async ({ inventoryPage }) => {
    await inventoryPage.goto();

    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.addToCart('Sauce Labs Bike Light');
    await inventoryPage.expectCartCount(2);

    await inventoryPage.removeFromCart('Sauce Labs Backpack');
    await inventoryPage.expectCartCount(1);
  });
});
