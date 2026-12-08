import { useCallback, useEffect, useState } from "react";
import { fetchGuest, getCachedGuest, normalizeSlug } from "./api";
import type { Guest } from "./types";

/**
 * Reads ?to=<slug> and resolves the guest. Renders instantly from sessionStorage when possible,
 * otherwise starts with null (generic greeting) and swaps the name in once the API answers.
 *
 * `failed` is true only when the lookup could not complete (network/server error) and nothing is
 * cached, which is different from an unknown slug (`guest === null`, `failed === false`).
 */
export function useGuest() {
  const [slug] = useState(() => normalizeSlug(new URLSearchParams(window.location.search).get("to")));
  const [guest, setGuest] = useState<Guest | null>(() => getCachedGuest(slug));
  const [loading, setLoading] = useState(Boolean(slug));
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    fetchGuest(slug)
      .then((g) => !cancelled && setGuest(g))
      .catch(() => !cancelled && setFailed(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [slug, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { slug, guest, loading, failed: failed && !guest, retry };
}
