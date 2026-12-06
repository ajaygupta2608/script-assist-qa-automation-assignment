import { test, expect } from '../../src/fixtures/api';
import { bookingSchema, createdBookingSchema } from '../../src/schemas/booking';
import { buildBooking } from '../../src/test-data/booking';

test.describe('booking lifecycle', () => {
  test('create a booking @smoke', async ({ bookingClient }) => {
    const data = buildBooking();
    const res = await bookingClient.create(data);
    expect(res.status()).toBe(200);

    const body = createdBookingSchema.parse(await res.json());
    expect(body.booking).toMatchObject(data);

    await bookingClient.delete(body.bookingid); // clean up our own data
  });

  test('read a booking @smoke', async ({ bookingClient, booking }) => {
    const res = await bookingClient.get(booking.id);
    expect(res.status()).toBe(200);
    expect(bookingSchema.parse(await res.json())).toMatchObject(booking.data);
  });

  test('update a booking with PUT @regression', async ({ bookingClient, booking }) => {
    const updated = buildBooking({ firstname: 'Updated', totalprice: 999 });
    const res = await bookingClient.update(booking.id, updated);
    expect(res.status()).toBe(200);
    expect(bookingSchema.parse(await res.json())).toMatchObject(updated);
  });

  test('update part of a booking with PATCH @regression', async ({ bookingClient, booking }) => {
    const res = await bookingClient.patch(booking.id, { firstname: 'Patched', totalprice: 321 });
    expect(res.status()).toBe(200);

    const body = bookingSchema.parse(await res.json());
    expect(body.firstname).toBe('Patched');
    expect(body.totalprice).toBe(321);
    expect(body.lastname).toBe(booking.data.lastname); // untouched fields stay the same
  });

  test('delete a booking @regression', async ({ bookingClient, booking }) => {
    const res = await bookingClient.delete(booking.id);
    expect(res.status()).toBe(201); // quirk: successful delete answers 201

    const after = await bookingClient.get(booking.id);
    expect(after.status()).toBe(404);
  });
});

test.describe('negative cases', () => {
  test('update with an invalid token is forbidden @regression', async ({
    bookingClient,
    booking,
  }) => {
    const res = await bookingClient.update(booking.id, buildBooking(), 'invalid-token');
    expect(res.status()).toBe(403);
  });

  test('create with an invalid payload fails @regression', async ({ bookingClient }) => {
    const res = await bookingClient.create({ firstname: 'Only first name' });
    expect(res.status()).toBe(500); // quirk: validation errors surface as 500, not 400
  });

  test('read a non-existent booking returns 404 @regression', async ({ bookingClient }) => {
    const res = await bookingClient.get(999_999_999);
    expect(res.status()).toBe(404);
  });
});
