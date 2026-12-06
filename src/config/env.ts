import 'dotenv/config';

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

export const env = {
  uiBaseUrl: required('UI_BASE_URL'),
  apiBaseUrl: required('API_BASE_URL'),
  username: required('APP_USERNAME'),
  password: required('APP_PASSWORD'),
  apiUsername: required('API_USERNAME'),
  apiPassword: required('API_PASSWORD'),
  isCI: !!process.env.CI,
};
