/**
 * In-memory stand-in for the Apps Script API, used when VITE_API_URL is empty.
 * Mirrors the real contract (see apps-script/Code.gs) closely enough for UI work.
 */
import type { ApiResult, Guest, RsvpPayload, Wish, WishesPage } from "./types";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

const guests: Record<string, Guest> = {
  "budi-santoso": { nama: "Budi Santoso", sesi: "keduanya", rsvp: null },
  "siti-rahma": { nama: "Siti Rahma & Keluarga", sesi: "resepsi", rsvp: { hadir: "ya", jumlah: 3 } },
};

const wishes: Wish[] = [
  { nama: "Siti Rahma", ucapan: "Selamat menempuh hidup baru! Tuhan memberkati rumah tangga kalian, penuh kasih sampai akhir hayat.", waktu: minutesAgo(12) },
  { nama: "Andi Wijaya", ucapan: "Bahagia selalu untuk kalian berdua. Sampai jumpa di hari H!", waktu: minutesAgo(180) },
  { nama: "Dewi Lestari", ucapan: "Akhirnya! Turut berbahagia, semoga langgeng sampai kakek nenek.", waktu: minutesAgo(60 * 26) },
];

export const mockApi = {
  async guest(slug: string): Promise<ApiResult<Guest>> {
    await delay(600);
    const guest = guests[slug];
    return guest ? { ok: true, ...guest } : { ok: false, notFound: true, error: "Tamu tidak ditemukan" };
  },

  async wishes(page: number, size: number): Promise<ApiResult<WishesPage>> {
    await delay(400);
    const start = (page - 1) * size;
    return { ok: true, items: wishes.slice(start, start + size), total: wishes.length };
  },

  async rsvp(payload: RsvpPayload): Promise<ApiResult<object>> {
    await delay(900);
    if (payload.website) return { ok: true };
    const guest = guests[payload.slug];
    if (guest) guest.rsvp = { hadir: payload.hadir, jumlah: payload.jumlah };
    if (payload.ucapan.trim()) {
      wishes.unshift({ nama: payload.nama, ucapan: payload.ucapan.trim(), waktu: new Date().toISOString() });
    }
    return { ok: true };
  },
};
