import { content, type EventInfo } from "../content";
import { MapPin } from "../components/Icons";
import { SectionTitle } from "../components/SectionTitle";
import { googleCalendarUrl, icsDataUrl } from "../lib/calendar";
import { addressTo } from "../lib/address";
import { formatDate, formatTime } from "../lib/format";

/**
 * Set like the details card tucked into a printed invitation suite: the time is the largest thing
 * on it, the venue is set in the display face, everything else stays quiet.
 */
function EventCard({ event }: { event: EventInfo }) {
  return (
    <article className="flex flex-col rounded-[var(--radius-card)] bg-paper-shade p-7 lg:p-10">
      <h3 className="text-lg font-medium lg:text-xl">{event.title}</h3>

      <dl className="mt-5 flex-1">
        <dt className="sr-only">Waktu</dt>
        <dd className="font-display text-[clamp(4.5rem,24vw,6rem)] leading-[0.9] tracking-[-0.02em] lg:text-[7.5rem]">
          {formatTime(event.start)}
        </dd>
        <dd className="mt-3 text-base text-ink-soft">
          sampai {formatTime(event.end)} {content.meta.timezoneLabel}
        </dd>
        <dt className="sr-only">Tanggal</dt>
        <dd className="mt-1 text-base text-ink-soft">{formatDate(event.start)}</dd>

        <dt className="sr-only">Tempat</dt>
        <dd className="mt-8 font-display text-[1.75rem] leading-tight lg:mt-10 lg:text-[2rem]">{event.venue}</dd>
        <dd className="mt-2 max-w-[40ch] text-base leading-relaxed text-ink-soft">{event.address}</dd>

        {event.livestreamUrl && (
          <>
            <dt className="sr-only">Siaran langsung</dt>
            <dd className="mt-5 text-base text-ink-soft">
              Berhalangan hadir?{" "}
              <a href={event.livestreamUrl} target="_blank" rel="noopener noreferrer" className="text-link text-ink">
                Ikuti siaran langsung
              </a>
            </dd>
          </>
        )}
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

export function Event({ guestName }: { guestName: string | null }) {
  return (
    <section aria-labelledby="event-title" className="py-20 lg:py-32">
      <div className="page">
        <SectionTitle id="event-title" title={content.eventSection.title} intro={addressTo(content.eventSection.intro, guestName)} />
        <div className="mt-10 grid gap-4 md:grid-cols-2 md:gap-6 lg:mt-14">
          {content.events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </div>
    </section>
  );
}
