import { useEffect, useRef, useState } from "react";
import { content } from "../content";
import { ArrowLeft, ArrowRight } from "../components/Icons";
import { Reveal } from "../components/Reveal";
import { SectionTitle } from "../components/SectionTitle";
import { ApiError, fetchWishes, WISHES_PAGE_SIZE } from "../lib/api";
import { formatRelative } from "../lib/format";
import type { WishesPage } from "../lib/types";

interface WishesProps {
  index: number;
  /** Increment to reload from page 1 (e.g. after an RSVP with a wish). */
  refreshKey: number;
}

export function Wishes({ index, refreshKey }: WishesProps) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<WishesPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => setPage(1), [refreshKey]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetchWishes(page)
      .then((res) => !cancelled && setData(res))
      .catch((err) => !cancelled && setError(err instanceof ApiError ? err.message : "Gagal memuat ucapan."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [page, refreshKey, retry]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / WISHES_PAGE_SIZE)) : 1;

  const goTo = (next: number) => {
    setPage(next);
    listRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <section aria-labelledby="wishes-title" className="px-7 py-24">
      <SectionTitle index={index} id="wishes-title" label={content.wishes.label} title={content.wishes.title} />
      {data && data.total > 0 && <p className="mt-4 text-sm text-ink-muted">{data.total} ucapan</p>}

      <Reveal>
      <div ref={listRef} className="mt-10 scroll-mt-8" aria-busy={loading}>
        {error ? (
          <div className="border-l-2 border-danger pl-4" role="alert">
            <p className="text-sm text-danger">{error}</p>
            <button type="button" onClick={() => setRetry((n) => n + 1)} className="link-underline mt-2 min-h-11 text-sm">
              Coba lagi
            </button>
          </div>
        ) : !data && loading ? (
          <ul className="divide-y divide-line border-y border-line" aria-label="Memuat ucapan">
            {[0, 1, 2].map((i) => (
              <li key={i} className="space-y-3 py-6">
                <div className="h-5 w-1/3 animate-pulse bg-line/70" />
                <div className="h-3 w-full animate-pulse bg-line/50" />
                <div className="h-3 w-2/3 animate-pulse bg-line/50" />
              </li>
            ))}
          </ul>
        ) : data && data.items.length === 0 ? (
          <p className="font-display text-xl text-ink-muted italic">{content.wishes.empty}</p>
        ) : (
          <ul className={`divide-y divide-line border-y border-line transition-opacity ${loading ? "opacity-50" : ""}`}>
            {data?.items.map((wish, i) => (
              <li key={`${wish.waktu}-${i}`} className="py-6">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-display text-xl leading-tight">{wish.nama}</p>
                  {wish.waktu && (
                    <time dateTime={wish.waktu} className="shrink-0 text-xs text-ink-muted">
                      {formatRelative(wish.waktu)}
                    </time>
                  )}
                </div>
                <p className="mt-2 text-[0.9375rem] leading-relaxed break-words whitespace-pre-line text-ink-muted">{wish.ucapan}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
      </Reveal>

      {totalPages > 1 && !error && (
        <nav aria-label="Halaman ucapan" className="mt-8 flex items-center justify-between">
          <button type="button" onClick={() => goTo(page - 1)} disabled={page <= 1 || loading} className="btn px-0 disabled:opacity-30">
            <ArrowLeft /> Baru
          </button>
          <p className="text-sm text-ink-muted tabular-nums">
            {page} / {totalPages}
          </p>
          <button type="button" onClick={() => goTo(page + 1)} disabled={page >= totalPages || loading} className="btn px-0 disabled:opacity-30">
            Lama <ArrowRight />
          </button>
        </nav>
      )}
    </section>
  );
}
