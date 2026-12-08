import { useEffect, useState } from "react";
import { fetchGuest, getCachedGuest, normalizeSlug } from "./api";
import type { Guest } from "./types";

/**
 * Reads ?to=<slug> and resolves the guest. Renders instantly from sessionStorage when possible,
 * otherwise starts with null (generic greeting) and swaps the name in once the API answers.
 */
export function useGuest() {
  const [slug] = useState(() => normalizeSlug(new URLSearchParams(window.location.search).get("to")));
  const [guest, setGuest] = useState<Guest | null>(() => getCachedGuest(slug));
  const [loading, setLoading] = useState(Boolean(slug));

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    fetchGuest(slug)
      .then((g) => !cancelled && setGuest(g))
      .catch(() => {
        // Network failure: keep whatever we have (cached guest or generic greeting).
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  return { slug, guest, loading };
}
