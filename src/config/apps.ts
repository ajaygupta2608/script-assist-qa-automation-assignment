export type AppName = 'saucedemo' | 'todomvc';

export interface AppConfig {
  name: AppName;
  baseUrl: string;
  testDir: string;
  tags: string[];
  roles: string[];
}

export const apps: Record<AppName, AppConfig> = {
  saucedemo: {
    name: 'saucedemo',
    baseUrl: process.env.UI_BASE_URL ?? 'https://www.saucedemo.com',
    testDir: './tests/ui',
    tags: ['@smoke', '@regression'],
    roles: ['standard', 'problem', 'performance_glitch'],
  },
  todomvc: {
    name: 'todomvc',
    baseUrl: process.env.TODOMVC_BASE_URL ?? 'https://demo.playwright.dev/todomvc/',
    testDir: './tests/todomvc',
    tags: ['@smoke', '@regression'],
    roles: [],
  },
};

export function selectedApps(): AppConfig[] {
  const requested = process.env.APP;
  if (!requested) return Object.values(apps);
  const app = apps[requested as AppName];
  if (!app) {
    throw new Error(`Unknown APP "${requested}". Valid: ${Object.keys(apps).join(', ')}`);
  }
  return [app];
}
