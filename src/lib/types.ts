export type Attendance = "ya" | "tidak";

/** Informational column in the Tamu sheet (its dropdown lives in the deployed Code.gs); never shown on the page. */
export type Session = string;

export interface RsvpStatus {
  hadir: Attendance;
  jumlah: number;
}

export interface Guest {
  nama: string;
  sesi: Session;
  rsvp: RsvpStatus | null;
}

export interface Wish {
  nama: string;
  ucapan: string;
  /** ISO 8601 timestamp */
  waktu: string;
}

export interface WishesPage {
  items: Wish[];
  total: number;
}

export interface RsvpPayload {
  slug: string;
  nama: string;
  hadir: Attendance;
  jumlah: number;
  ucapan: string;
  /** Honeypot field: must stay empty for real users. */
  website: string;
}

/** `notFound` distinguishes "this slug is not registered" from a server failure. */
export type ApiResult<T> = ({ ok: true } & T) | { ok: false; error: string; notFound?: boolean };
