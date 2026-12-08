import { content } from "../content";
import { formatDate } from "../lib/format";
import { useNow } from "../lib/useNow";

const target = new Date(content.events[0]!.start).getTime();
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

export function Countdown() {
  const now = useNow(1000);
  const remaining = target - now;
  const parts = split(Math.max(0, remaining));

  return (
    <section aria-labelledby="countdown-title" className="bg-night py-16 text-paper lg:py-24">
      <div className="page lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-10">
        <header className="lg:col-span-4">
          <h2 id="countdown-title" className="font-display text-[1.75rem] leading-tight font-medium lg:text-[2.25rem]">
            {content.countdown.title}
          </h2>
          <p className="mt-2 text-base text-paper/70">{formatDate(content.events[0]!.start)}</p>
        </header>

        <div className="mt-8 lg:col-span-7 lg:col-start-6 lg:mt-0">
          {remaining > 0 ? (
            <>
              {/* Ticking digits are hidden from screen readers; they get one stable sentence instead. */}
              {/* Natural widths with a fixed gap: the day count can have three digits. */}
              <dl className="flex flex-wrap gap-x-7 gap-y-4 md:gap-x-10 lg:justify-between lg:gap-x-0" aria-hidden>
                {parts.map(({ label, value }) => (
                  <div key={label} className="flex flex-col-reverse">
                    <dt className="mt-1 text-sm text-paper/70">{label}</dt>
                    <dd className="font-display text-[clamp(2.5rem,11vw,4rem)] leading-none font-normal tabular-nums md:text-7xl lg:text-[5.5rem]">
                      {String(value).padStart(2, "0")}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="sr-only">{`${parts[0]!.value} hari lagi menuju ${content.events[0]!.title.toLowerCase()}.`}</p>
            </>
          ) : (
            <p className="font-display text-3xl leading-snug lg:text-4xl" role="status">
              {now < lastEnd ? content.countdown.ongoing : content.countdown.finished}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
