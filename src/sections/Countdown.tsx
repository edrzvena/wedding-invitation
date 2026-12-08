import { content } from "../content";
import { formatDate, formatDay, formatMonthYear } from "../lib/format";
import { useNow } from "../lib/useNow";

const first = content.events[0]!;
const target = new Date(first.start).getTime();
const lastEnd = Math.max(...content.events.map((e) => new Date(e.end).getTime()));

function split(ms: number) {
  const s = Math.floor(ms / 1000);
  return [
    { label: "hari", value: Math.floor(s / 86400) },
    { label: "jam", value: Math.floor((s % 86400) / 3600) },
    { label: "menit", value: Math.floor((s % 3600) / 60) },
    { label: "detik", value: s % 60 },
  ];
}

/**
 * The date set as the main event of the page, the way stationery sets it: oversized figures,
 * with the countdown as a quiet line underneath.
 */
export function Countdown() {
  const now = useNow(1000);
  const remaining = target - now;
  const parts = split(Math.max(0, remaining));

  return (
    <section aria-labelledby="countdown-title" className="overflow-hidden bg-night py-20 text-paper lg:py-28">
      <div className="page">
        <h2 id="countdown-title" className="text-base text-paper/70 lg:text-lg">
          {content.countdown.title}
        </h2>

        {/* Day on its own line, month and year under it, both as large as the width allows. */}
        <p className="mt-6 font-display leading-[0.86] font-normal tracking-[-0.02em] lg:mt-8">
          <span className="sr-only">{formatDate(first.start)}</span>
          <span aria-hidden className="block text-[clamp(5rem,27vw,9rem)] md:text-[clamp(6rem,15.5vw,14.5rem)]">
            {formatDay(first.start)}
          </span>
          <span aria-hidden className="block text-[clamp(3.25rem,17vw,6rem)] whitespace-nowrap md:text-[clamp(6rem,15.5vw,14.5rem)]">
            {formatMonthYear(first.start)}
          </span>
        </p>

        <div className="mt-10 lg:mt-14">
          {remaining > 0 ? (
            <>
              {/* Ticking figures are hidden from screen readers; they get one stable sentence instead. */}
              <dl className="flex flex-wrap gap-x-8 gap-y-4 md:gap-x-12" aria-hidden>
                {parts.map(({ label, value }) => (
                  <div key={label} className="flex flex-row-reverse items-baseline justify-end gap-2">
                    <dt className="text-base text-paper/70">{label}</dt>
                    <dd className="font-display text-[2.5rem] leading-none tabular-nums lg:text-[3.25rem]">
                      {label === "hari" ? value : String(value).padStart(2, "0")}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="sr-only">{`${parts[0]!.value} hari lagi menuju ${first.title.toLowerCase()}.`}</p>
            </>
          ) : (
            <p className="max-w-[30ch] font-display text-3xl leading-snug lg:text-4xl" role="status">
              {now < lastEnd ? content.countdown.ongoing : content.countdown.finished}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
