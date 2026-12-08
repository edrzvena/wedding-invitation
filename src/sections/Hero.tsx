import { content } from "../content";
import { Picture } from "../components/Picture";
import { images } from "../lib/images";
import { formatDate, formatTime } from "../lib/format";
import { useParallax } from "../lib/useParallax";

const firstEvent = content.events[0]!;

/**
 * Phones: the photo fills most of the screen with the names set over a dark gradient.
 * Desktop: a two-page spread, names on the left page and the portrait photo on the right,
 * so prewedding photos are not cropped into a landscape strip.
 */
export function Hero({ revealed, guestName }: { revealed: boolean; guestName: string | null }) {
  const photoRef = useParallax<HTMLDivElement>(0.15);

  return (
    <section
      aria-label="Pembuka"
      className="relative h-[82svh] min-h-[520px] overflow-hidden bg-night text-paper lg:grid lg:h-svh lg:min-h-[640px] lg:grid-cols-2 lg:bg-paper lg:text-ink"
    >
      <div data-hero-photo className="absolute inset-0 overflow-hidden lg:relative lg:order-2">
        <div ref={photoRef} className="absolute inset-0 will-change-transform">
          <Picture
            image={images.hero}
            alt={`Foto ${content.groom.nickname} dan ${content.bride.nickname}`}
            sizes="(min-width: 1024px) 50vw, 100vw"
            priority
            // Settles from a slight zoom while the cover opens over it.
            className={`h-full w-full object-cover transition-[scale] duration-[2400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:scale-100 motion-reduce:transition-none ${
              revealed ? "scale-100" : "scale-[1.12]"
            }`}
          />
        </div>
        <div className="absolute inset-0 bg-linear-to-b from-transparent from-40% to-night/85 lg:hidden" aria-hidden />
      </div>

      <div data-hero-text className="absolute inset-x-0 bottom-0 px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] lg:relative lg:order-1 lg:flex lg:flex-col lg:justify-center lg:px-16 lg:py-14 xl:px-24">
        <p className="font-display text-[clamp(3.25rem,15vw,4.75rem)] leading-[0.95] font-normal lg:text-[clamp(5rem,8vw,8.5rem)]">
          {content.groom.nickname}
          <span className="block text-[0.5em] leading-[1.4] lg:text-[0.4em]">&amp;</span>
          {content.bride.nickname}
        </p>
        <p className="mt-5 text-base text-paper/85 lg:mt-10 lg:text-lg lg:text-ink">{formatDate(firstEvent.start)}</p>
        <p className="mt-3 hidden max-w-[36ch] text-base leading-relaxed text-ink-soft lg:block">{content.meta.description}</p>

        {/* Desktop only: the front of the card also carries the guest's name, the day's schedule
            and the one action that matters. Phones get the same information further down. */}
        <div className="mt-10 hidden max-w-md lg:block xl:mt-14">
          {guestName && (
            <p className="text-base text-ink-soft">
              {content.hero.guestPrefix} <span className="font-display text-[1.375rem] text-ink">{guestName}</span>
            </p>
          )}
          <dl className="mt-6 space-y-4">
            {content.events.map((event) => (
              <div key={event.id} className="grid grid-cols-[4.5rem_1fr] items-baseline gap-4">
                <dt className="font-display text-[1.75rem] leading-none">{formatTime(event.start)}</dt>
                <dd className="text-base leading-snug">
                  {event.title}
                  <span className="block text-ink-soft">{event.venue}</span>
                </dd>
              </div>
            ))}
          </dl>
          <a href="#rsvp" className="btn-primary mt-8">
            {content.hero.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
