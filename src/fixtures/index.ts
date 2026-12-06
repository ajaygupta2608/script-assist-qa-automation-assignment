import { test as base } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { env } from '../config/env';
import { roles, Role } from '../config/roles';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

type TestFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  role: Role | null;
};

type WorkerFixtures = {
  authFor: (role: Role) => Promise<string>;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // Worker-scoped: runs once per worker, caches one session file per role.
  authFor: [
    async ({ browser }, use, workerInfo) => {
      const cache = new Map<Role, string>();

      await use(async (role) => {
        const cached = cache.get(role);
        if (cached) return cached;

        const file = path.resolve(
          'playwright/.auth',
          `${role}-worker${workerInfo.parallelIndex}.json`,
        );
        fs.mkdirSync(path.dirname(file), { recursive: true });

        const context = await browser.newContext({ baseURL: env.uiBaseUrl });
        try {
          const page = await context.newPage();
          const login = new LoginPage(page);
          await login.goto();
          await login.login(roles[role], env.password);
          await login.expectLoggedIn(20_000);
          await context.storageState({ path: file });
        } finally {
          await context.close();
        }

        cache.set(role, file);
        return file;
      });
    },
    { scope: 'worker', timeout: 60_000 },
  ],

  // Option: tests pick a role with test.use({ role: 'standard' }). Default = logged out.
  role: [null, { option: true }],

  // Built-in fixture override: start each test with the saved session for its role.
  storageState: async ({ authFor, role }, use) => {
    await use(role ? await authFor(role) : undefined);
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
});

export { expect } from '@playwright/test';
