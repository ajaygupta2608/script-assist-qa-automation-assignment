import { test, expect } from '@playwright/test';

test('Restful-Booker health check returns 201 @smoke', async ({ request }) => {
  const res = await request.get('/ping');
  expect(res.status()).toBe(201);
});
