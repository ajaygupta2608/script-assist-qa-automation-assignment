import { randomString } from '../utils/random';
import type { Booking } from '../schemas/booking';

// Unique data on every call, so tests never rely on existing server data.
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    firstname: `First-${randomString(6)}`,
    lastname: `Last-${randomString(6)}`,
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2026-12-01', checkout: '2026-12-05' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
