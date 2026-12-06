import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { Booking } from '../schemas/booking';

export class BookingClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  private authHeaders(token: string) {
    return {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Cookie: `token=${token}`,
    };
  }

  create(data: object): Promise<APIResponse> {
    return this.request.post('/booking', {
      data,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    });
  }

  get(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`, { headers: { Accept: 'application/json' } });
  }

  update(id: number, data: Booking, token = this.token): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data, headers: this.authHeaders(token) });
  }

  patch(id: number, data: Partial<Booking>, token = this.token): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data, headers: this.authHeaders(token) });
  }

  delete(id: number, token = this.token): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: this.authHeaders(token) });
  }
}
