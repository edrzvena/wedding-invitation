import { content, type EventInfo } from "../content";
import { Calendar, MapPin } from "../components/Icons";
import { Reveal } from "../components/Reveal";
import { SectionTitle } from "../components/SectionTitle";
import { googleCalendarUrl, icsDataUrl } from "../lib/calendar";
import { formatDay, formatMonthYear, formatTimeRange, formatWeekday } from "../lib/format";

function EventCard({ event }: { event: EventInfo }) {
  return (
    <article className="border-t border-ink pt-8 lg:pt-10">
      <h3 className="font-display text-[2rem] leading-none italic lg:text-[2.5rem]">{event.title}</h3>

      <div className="mt-8 grid grid-cols-[auto_1fr] items-center gap-6">
        <p className="font-display text-[5.5rem] leading-[0.8] font-light lining-nums lg:text-[7rem]">{formatDay(event.start)}</p>
        <div className="border-l border-line pl-6">
          <p className="eyebrow text-accent">{formatWeekday(event.start)}</p>
          <p className="mt-1.5 font-display text-xl">{formatMonthYear(event.start)}</p>
          <p className="mt-1 text-sm text-ink-muted">{formatTimeRange(event.start, event.end)}</p>
        </div>
      </div>

      <div className="mt-8">
        <p className="font-medium">{event.venue}</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-muted">{event.address}</p>
      </div>

      <div className="mt-7 flex flex-col gap-3 lg:mt-9">
        <a href={event.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">
          <MapPin />
          Petunjuk Arah
        </a>
        <div className="flex flex-wrap items-center justify-center gap-x-2 text-sm text-ink-muted">
          <Calendar />
          <span>Simpan ke kalender:</span>
          <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className="link-underline inline-flex min-h-11 items-center text-ink">
            Google
          </a>
          <span aria-hidden>·</span>
          <a href={icsDataUrl(event)} download={`${event.id}.ics`} className="link-underline inline-flex min-h-11 items-center text-ink">
            Apple / Outlook
          </a>
        </div>
      </div>
    </article>
  );
}

export function Event({ index }: { index: number }) {
  return (
    <section aria-labelledby="event-title" className="py-24 lg:py-36">
      <div className="page">
        <SectionTitle
          index={index}
          id="event-title"
          label={content.eventSection.label}
          title={content.eventSection.title}
          intro={content.eventSection.intro}
        />
        {/* Desktop: akad and resepsi side by side, like two columns of a programme. */}
        <div className="mt-14 space-y-16 md:grid md:grid-cols-2 md:gap-x-12 md:space-y-0 lg:mt-20 lg:gap-x-20">
          {content.events.map((event, i) => (
            <Reveal key={event.id} delay={i * 0.1}>
              <EventCard event={event} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
