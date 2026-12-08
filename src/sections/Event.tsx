import { content, type EventInfo } from "../content";
import { MapPin } from "../components/Icons";
import { SectionTitle } from "../components/SectionTitle";
import { googleCalendarUrl, icsDataUrl } from "../lib/calendar";
import { formatDate, formatTimeRange } from "../lib/format";

function EventCard({ event }: { event: EventInfo }) {
  return (
    <article className="rounded-[var(--radius-card)] bg-paper-shade p-7 lg:p-10">
      <h3 className="font-display text-[2rem] leading-tight font-medium lg:text-[2.5rem]">{event.title}</h3>

      <dl className="mt-6 space-y-4 text-base">
        <div>
          <dt className="sr-only">Tanggal</dt>
          <dd className="font-medium">{formatDate(event.start)}</dd>
          <dd className="text-ink-soft">{formatTimeRange(event.start, event.end)}</dd>
        </div>
        <div>
          <dt className="sr-only">Tempat</dt>
          <dd className="font-medium">{event.venue}</dd>
          <dd className="leading-relaxed text-ink-soft">{event.address}</dd>
        </div>
      </dl>

      <a href={event.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-8 w-full sm:w-auto">
        <MapPin />
        Buka di Google Maps
      </a>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 text-sm text-ink-soft">
        <span>Simpan ke kalender:</span>
        <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className="text-link inline-flex min-h-11 items-center text-ink">
          Google
        </a>
        <a href={icsDataUrl(event)} download={`${event.id}.ics`} className="text-link inline-flex min-h-11 items-center text-ink">
          Apple / Outlook
        </a>
      </div>
    </article>
  );
}

export function Event() {
  return (
    <section aria-labelledby="event-title" className="py-20 lg:py-32">
      <div className="page">
        <SectionTitle id="event-title" title={content.eventSection.title} intro={content.eventSection.intro} />
        <div className="mt-10 grid gap-4 md:grid-cols-2 md:gap-6 lg:mt-14">
          {content.events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </div>
    </section>
  );
}
