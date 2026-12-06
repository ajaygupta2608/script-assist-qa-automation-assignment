// import { test } from '../../src/fixtures';
// import { env } from '../../src/config/env';

// test('user can log in with valid credentials @smoke', async ({ loginPage }) => {
//   await loginPage.goto();
//   await loginPage.login(env.username, env.password);
//   await loginPage.expectLoggedIn();
// });
import { test } from '../../src/fixtures';
import { env } from '../../src/config/env';
import { roles } from '../../src/config/roles';

test.describe('login', () => {
  test('valid credentials log the user in @smoke', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(roles.standard, env.password);
    await loginPage.expectLoggedIn();
  });

  test('invalid credentials show an error @regression', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(roles.standard, 'wrong_password');
    await loginPage.expectError('Username and password do not match');
  });

  test('locked out user cannot log in @regression', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('locked_out_user', env.password);
    await loginPage.expectError('this user has been locked out');
  });
});
