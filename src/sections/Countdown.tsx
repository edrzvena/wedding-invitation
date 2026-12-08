import { content } from "../content";
import { Reveal } from "../components/Reveal";
import { SectionTitle } from "../components/SectionTitle";
import { formatDate } from "../lib/format";
import { useNow } from "../lib/useNow";

const target = new Date(content.events[0]!.start).getTime();
const lastEnd = Math.max(...content.events.map((e) => new Date(e.end).getTime()));

function split(ms: number) {
  const s = Math.floor(ms / 1000);
  return [
    { label: "Hari", value: Math.floor(s / 86400) },
    { label: "Jam", value: Math.floor((s % 86400) / 3600) },
    { label: "Menit", value: Math.floor((s % 3600) / 60) },
    { label: "Detik", value: s % 60 },
  ];
}

export function Countdown({ index }: { index: number }) {
  const now = useNow(1000);
  const remaining = target - now;

  return (
    <section aria-labelledby="countdown-title" className="border-y border-line bg-paper py-20 lg:py-28">
      <div className="page lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-10">
        <div className="lg:col-span-4">
          <SectionTitle
            index={index}
            id="countdown-title"
            label={content.countdown.label}
            title={content.countdown.title}
            intro={formatDate(content.events[0]!.start)}
          />
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          {remaining > 0 ? (
            // aria-hidden on the ticking digits: screen readers get one stable sentence instead of updates every second.
            <>
              <Reveal>
                <div className="mt-10 grid grid-cols-4 divide-x divide-line lg:mt-0" aria-hidden>
                  {split(remaining).map(({ label, value }) => (
                    <div key={label} className="flex flex-col items-center px-1">
                      <span className="font-display text-[clamp(2.5rem,12vw,3.5rem)] leading-none font-light tabular-nums lining-nums md:text-7xl lg:text-[6.5rem]">
                        {String(value).padStart(2, "0")}
                      </span>
                      <span className="eyebrow mt-3 text-ink-muted lg:mt-5">{label}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
              <p className="sr-only">
                {`${split(remaining)[0]!.value} hari lagi menuju ${content.events[0]!.title.toLowerCase()}.`}
              </p>
            </>
          ) : (
            <p className="mt-10 font-display text-3xl leading-snug italic lg:mt-0 lg:text-5xl" role="status">
              {now < lastEnd ? content.countdown.ongoing : content.countdown.finished}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
