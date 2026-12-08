import { content } from "../content";

/**
 * Replaces the generic "Bapak/Ibu/Saudara/i" in a sentence with the guest's own name when they
 * opened a personal link, so the invitation keeps addressing them by name after the cover.
 */
export function addressTo(text: string, guestName: string | null | undefined): string {
  // A replacer function, so "$" in a name is never read as a replacement pattern.
  return guestName ? text.replaceAll(content.cover.fallbackGuest, () => guestName) : text;
}
