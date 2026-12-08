import { useEffect, useRef, useState } from "react";
import { content } from "../content";
import { ArrowLeft, ArrowRight } from "../components/Icons";
import { SplitSection } from "../components/SplitSection";
import { ApiError, fetchWishes, WISHES_PAGE_SIZE } from "../lib/api";
import { formatRelative } from "../lib/format";
import type { WishesPage } from "../lib/types";

interface WishesProps {
  /** Increment to reload from page 1 (e.g. after an RSVP with a wish). */
  refreshKey: number;
}

export function Wishes({ refreshKey }: WishesProps) {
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
  const items = data?.items ?? [];
  const featured = page === 1 ? items[0] : undefined;
  const rest = featured ? items.slice(1) : items;

  const goTo = (next: number) => {
    setPage(next);
    listRef.current?.scrollIntoView({ block: "start" });
  };

  return (
    <SplitSection
      id="wishes-title"
      title={content.wishes.title}
      aside={
        data && data.total > 0 ? (
          <p className="flex items-baseline gap-3">
            <span className="font-display text-[3.5rem] leading-none tabular-nums lg:text-[6rem]">{data.total}</span>
            <span className="text-base text-ink-soft">ucapan</span>
          </p>
        ) : undefined
      }
    >
      <div ref={listRef} className="scroll-mt-8 lg:scroll-mt-24" aria-busy={loading}>
        {error ? (
          <div className="rounded-[var(--radius-card)] bg-danger/8 p-5 text-danger" role="alert">
            <p className="text-base">{error}</p>
            <button type="button" onClick={() => setRetry((n) => n + 1)} className="text-link mt-2 flex min-h-11 items-center text-sm">
              Coba lagi
            </button>
          </div>
        ) : !data && loading ? (
          <ul className="space-y-8" aria-label="Memuat ucapan">
            {[0, 1, 2].map((i) => (
              <li key={i} className="space-y-3">
                <div className="h-4 w-1/3 rounded bg-paper-shade" />
                <div className="h-3 w-full rounded bg-paper-shade" />
                <div className="h-3 w-2/3 rounded bg-paper-shade" />
              </li>
            ))}
          </ul>
        ) : data && data.items.length === 0 ? (
          <p className="text-base text-ink-soft">{content.wishes.empty}</p>
        ) : (
          <div className={`transition-opacity duration-150 ${loading ? "opacity-50" : ""}`}>
            {/* The newest wish is pulled out large, like a quote in a magazine spread. */}
            {featured && (
              <figure className="mb-12 lg:mb-16">
                <blockquote
                  className={`font-display bodoni-text leading-[1.35] text-pretty break-words whitespace-pre-line ${
                    featured.ucapan.length > 140 ? "text-[1.375rem] lg:text-[1.75rem]" : "text-[1.75rem] lg:text-[2.375rem]"
                  }`}
                >
                  {featured.ucapan}
                </blockquote>
                <figcaption className="mt-5 flex items-baseline gap-3 text-base">
                  <span className="font-semibold">{featured.nama}</span>
                  {featured.waktu && (
                    <time dateTime={featured.waktu} className="text-sm text-ink-soft">
                      {formatRelative(featured.waktu)}
                    </time>
                  )}
                </figcaption>
              </figure>
            )}
            <ul className="space-y-8 lg:space-y-10">
              {rest.map((wish, i) => (
                <li key={`${wish.waktu}-${i}`}>
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="font-semibold">{wish.nama}</p>
                    {wish.waktu && (
                      <time dateTime={wish.waktu} className="shrink-0 text-sm text-ink-soft">
                        {formatRelative(wish.waktu)}
                      </time>
                    )}
                  </div>
                  <p className="mt-1.5 text-base leading-relaxed break-words whitespace-pre-line text-ink-soft">{wish.ucapan}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {totalPages > 1 && !error && (
        <nav aria-label="Halaman ucapan" className="mt-10 flex items-center justify-between gap-3">
          <button type="button" onClick={() => goTo(page - 1)} disabled={page <= 1 || loading} className="btn-secondary px-5">
            <ArrowLeft /> Lebih baru
          </button>
          <p className="text-sm text-ink-soft tabular-nums">
            {page} dari {totalPages}
          </p>
          <button type="button" onClick={() => goTo(page + 1)} disabled={page >= totalPages || loading} className="btn-secondary px-5">
            Lebih lama <ArrowRight />
          </button>
        </nav>
      )}
    </SplitSection>
  );
}
