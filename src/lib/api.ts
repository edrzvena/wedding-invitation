import type { ApiResult, Guest, RsvpPayload, WishesPage } from "./types";
import { mockApi } from "./mockApi";

const API_URL = import.meta.env.VITE_API_URL?.trim() ?? "";
const TIMEOUT_MS = 15_000;
const GUEST_CACHE_PREFIX = "guest:";

export const WISHES_PAGE_SIZE = 10;
export const MAX_WISH_LENGTH = 300;
export const MAX_PARTY_SIZE = 5;

/**
 * The mock API is only allowed in development or when explicitly requested (VITE_USE_MOCK=true).
 * A production build without VITE_API_URL is rejected in vite.config.ts, so RSVPs can never be
 * silently "saved" into an in-memory mock on the live site.
 */
export const isMockApi = API_URL === "" && (import.meta.env.DEV || import.meta.env.VITE_USE_MOCK === "true");

if (isMockApi) console.info("[api] Using the in-memory mock API (VITE_API_URL is empty).");

export class ApiError extends Error {}

async function request<T>(init: { query?: Record<string, string>; body?: unknown }): Promise<T> {
  if (!API_URL) throw new ApiError("Layanan belum dikonfigurasi. Hubungi pengundang.");
  const url = new URL(API_URL);
  for (const [key, value] of Object.entries(init.query ?? {})) url.searchParams.set(key, value);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: init.body ? "POST" : "GET",
      // text/plain keeps this a "simple" request, so Apps Script never sees a CORS preflight.
      headers: init.body ? { "Content-Type": "text/plain;charset=utf-8" } : undefined,
      body: init.body ? JSON.stringify(init.body) : undefined,
      signal: controller.signal,
      redirect: "follow",
    });
    if (!res.ok) throw new ApiError(`Server merespons ${res.status}`);
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError("Koneksi terlalu lama. Coba lagi sebentar.");
    }
    throw new ApiError("Tidak dapat terhubung. Periksa koneksi internet kamu.");
  } finally {
    clearTimeout(timer);
  }
}

function unwrap<T>(result: ApiResult<T>): T {
  if (!result.ok) throw new ApiError(result.error);
  return result;
}

function readCache<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeCache(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode, in-app browsers); caching is best-effort.
  }
}

export function normalizeSlug(raw: string | null | undefined): string {
  return (raw ?? "").trim().toLowerCase();
}

/** Synchronous read of a previously fetched guest, so the cover can render the name instantly. */
export function getCachedGuest(slug: string): Guest | null {
  return slug ? readCache<Guest>(GUEST_CACHE_PREFIX + slug) : null;
}

/**
 * Returns null when the slug is empty or not registered (caller falls back to a generic greeting).
 * Throws ApiError on network/server failures so the caller can keep its cache and offer a retry.
 */
export async function fetchGuest(slug: string): Promise<Guest | null> {
  if (!slug) return null;
  const result = isMockApi
    ? await mockApi.guest(slug)
    : await request<ApiResult<Guest>>({ query: { action: "guest", slug } });
  if (!result.ok) {
    if (result.notFound) return null;
    throw new ApiError(result.error);
  }
  const { ok: _ok, ...guest } = result;
  writeCache(GUEST_CACHE_PREFIX + slug, guest);
  return guest;
}

export async function fetchWishes(page = 1): Promise<WishesPage> {
  const result = isMockApi
    ? await mockApi.wishes(page, WISHES_PAGE_SIZE)
    : await request<ApiResult<WishesPage>>({ query: { action: "wishes", page: String(page) } });
  const { items, total } = unwrap(result);
  return { items, total };
}

export async function postRsvp(payload: RsvpPayload): Promise<void> {
  const result = isMockApi
    ? await mockApi.rsvp(payload)
    : await request<ApiResult<object>>({ body: { action: "rsvp", ...payload } });
  unwrap(result);

  // Keep the cached guest in sync so the form shows the latest status after a reload.
  const cached = getCachedGuest(payload.slug);
  if (cached) {
    writeCache(GUEST_CACHE_PREFIX + payload.slug, {
      ...cached,
      rsvp: { hadir: payload.hadir, jumlah: payload.jumlah },
    } satisfies Guest);
  }
}
