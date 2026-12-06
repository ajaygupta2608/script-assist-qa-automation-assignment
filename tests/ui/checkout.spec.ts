import { test } from '../../src/fixtures';

test.describe('checkout', () => {
  test.use({ role: 'standard' });

  test('user can complete a purchase end to end @smoke', async ({
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.expectCartCount(1);

    await cartPage.goto();
    await cartPage.expectItemCount(1);
    await cartPage.checkout();

    await checkoutPage.fillDetails('Test', 'User', '12345');
    await checkoutPage.finish();
    await checkoutPage.expectOrderComplete();
  });

  test('checkout form shows an error when required fields are empty @regression', async ({
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart('Sauce Labs Backpack');

    await cartPage.goto();
    await cartPage.checkout();

    await checkoutPage.continueButton.click();
    await checkoutPage.expectError('First Name is required');
  });
});
