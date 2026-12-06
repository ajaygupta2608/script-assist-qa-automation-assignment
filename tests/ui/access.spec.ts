import { test, expect } from '../../src/fixtures';

test.describe('access control', () => {
  test('protected page redirects to login when logged out @regression', async ({
    inventoryPage,
    loginPage,
    page,
  }) => {
    await inventoryPage.goto();

    await expect(page).toHaveURL('/');
    await expect(loginPage.loginButton).toBeVisible();
    await loginPage.expectError("You can only access '/inventory.html' when you are logged in");
  });
});
