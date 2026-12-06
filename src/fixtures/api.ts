import { test as base } from '@playwright/test';
import { env } from '../config/env';
import { BookingClient } from '../api/BookingClient';
import { authSchema, createdBookingSchema, type Booking } from '../schemas/booking';
import { buildBooking } from '../test-data/booking';

type TestFixtures = {
  bookingClient: BookingClient;
  booking: { id: number; data: Booking };
};

type WorkerFixtures = {
  authToken: string;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // Once per worker: log in and keep the token.
  authToken: [
    async ({ playwright }, use) => {
      const context = await playwright.request.newContext({ baseURL: env.apiBaseUrl });
      const res = await context.post('/auth', {
        data: { username: env.apiUsername, password: env.apiPassword },
      });
      // Wrong credentials still return 200 with { reason }, so Zod fails here with a clear error.
      const { token } = authSchema.parse(await res.json());
      await context.dispose();
      await use(token);
    },
    { scope: 'worker' },
  ],

  bookingClient: async ({ request, authToken }, use) => {
    await use(new BookingClient(request, authToken));
  },

  // Creates a booking before the test and deletes it after, even if the test fails.
  booking: async ({ bookingClient }, use) => {
    const data = buildBooking();
    const res = await bookingClient.create(data);
    const { bookingid } = createdBookingSchema.parse(await res.json());

    try {
      await use({ id: bookingid, data });
    } finally {
      // No assertion: a test may already have deleted it.
      await bookingClient.delete(bookingid);
    }
  },
});

export { expect } from '@playwright/test';
