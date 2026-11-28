import type { components } from '@/types/api';
import { api } from '@/features/api/client';

/**
 * Calls for the anonymous tracking page. They never throw: the page needs the status AND the body of a 404/410
 * (`code` says expired / revoked / cancelled), which the generic unwrap() would flatten into a message.
 */
export type Res<T> = { ok: true; data: T } | { ok: false; status: number; body: unknown };

async function call<T>(p: Promise<{ data?: T; error?: unknown; response: Response }>): Promise<Res<T>> {
  try {
    const r = await p;
    if (r.error !== undefined || !r.response.ok) return { ok: false, status: r.response.status, body: r.error };
    return { ok: true, data: r.data as T };
  } catch {
    return { ok: false, status: 0, body: undefined }; // network
  }
}

type S = components['schemas'];

export const fetchSnapshot = (token: string): Promise<Res<S['TrackingSnapshotDto']>> => call(api.GET('/api/track/{token}', { params: { path: { token } } }));
export const mintReviewToken = (token: string): Promise<Res<S['ReviewTokenDto']>> => call(api.POST('/api/track/{token}/review-token', { params: { path: { token } } }));
export const submitReviewWithToken = (reviewToken: string, body: S['SubmitReviewDto']): Promise<Res<S['ReviewDto']>> =>
  call(api.POST('/api/reviews/by-token/{reviewToken}', { params: { path: { reviewToken } }, body }));
export const submitReviewAsCustomer = (id: string, body: S['SubmitReviewDto']): Promise<Res<S['ReviewDto']>> =>
  call(api.POST('/api/orders/{id}/review', { params: { path: { id } }, body }));
export const fetchOrderReviewState = (id: string): Promise<Res<S['ReviewStateDto']>> => call(api.GET('/api/orders/{id}/review', { params: { path: { id } } }));
