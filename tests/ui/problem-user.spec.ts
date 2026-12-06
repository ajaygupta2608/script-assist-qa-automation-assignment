import { test, expect } from '../../src/fixtures';

test.describe('problem user defects (known bugs, expected to fail)', () => {
  test.use({ role: 'problem' });

  test('DEFECT 1: every product shows its own image @regression', async ({ inventoryPage }) => {
    test.fail(true, 'Known bug: all products show the same dog image');

    await inventoryPage.goto();
    const sources = await inventoryPage.items
      .locator('img')
      .evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).src));

    expect(new Set(sources).size).toBe(sources.length);
  });

  test('DEFECT 2: sorting by price low to high reorders products @regression', async ({
    inventoryPage,
  }) => {
    test.fail(true, 'Known bug: the sort dropdown does not change the order');

    await inventoryPage.goto();
    await inventoryPage.sortBy('lohi');

    const prices = await inventoryPage.prices.allTextContents();
    const numbers = prices.map((p) => Number(p.replace('$', '')));

    expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
  });
});
