import { test } from '../../src/fixtures';
import { env } from '../../src/config/env';

test('user can log in with valid credentials @smoke', async ({ loginPage }) => {
  await loginPage.goto();
  await loginPage.login(env.username, env.password);
  await loginPage.expectLoggedIn();
});
