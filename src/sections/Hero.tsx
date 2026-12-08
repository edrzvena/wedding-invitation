import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { content } from "../content";
import { Picture } from "../components/Picture";
import { images } from "../lib/images";
import { formatDate, formatNumericDate } from "../lib/format";

const firstEvent = content.events[0]!;
const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Phones: full-bleed photo with the names over a gradient.
 * Desktop: a two-page spread, typography on the left page and the (usually portrait) photo on the
 * right, so prewedding photos are not cropped into a thin landscape strip.
 */
export function Hero({ opened }: { opened: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", reduceMotion ? "0%" : "18%"]);

  const enter = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: opened ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 1.1, ease, delay },
  });

  return (
    <section
      ref={ref}
      aria-label="Pembuka"
      className="relative h-svh min-h-[560px] overflow-hidden bg-ink text-ivory lg:grid lg:min-h-[640px] lg:grid-cols-2 lg:bg-ivory lg:text-ink"
    >
      {/* Photo: full-bleed on phones, right page on desktop */}
      <div className="absolute inset-0 overflow-hidden lg:relative lg:order-2">
        <m.div
          className="absolute inset-0 will-change-transform"
          style={{ y: photoY }}
          initial={{ scale: 1.12 }}
          animate={opened ? { scale: 1.04 } : undefined}
          transition={{ duration: 2.4, ease }}
        >
          <Picture
            image={images.hero}
            alt={`Foto ${content.groom.nickname} dan ${content.bride.nickname}`}
            sizes="(min-width: 1024px) 50vw, 100vw"
            priority
            className="h-full w-full object-cover"
          />
        </m.div>
        <div className="absolute inset-0 bg-linear-to-b from-ink/30 via-transparent to-ink/85 lg:hidden" aria-hidden />
      </div>

      {/* Typography: bottom overlay on phones, left page on desktop */}
      <div className="absolute inset-x-0 bottom-0 px-7 pb-[max(3rem,env(safe-area-inset-bottom))] lg:relative lg:order-1 lg:flex lg:flex-col lg:justify-between lg:px-16 lg:py-14 xl:px-24">
        <m.div className="hidden items-center justify-between lg:flex" {...enter(0.4)}>
          <p className="eyebrow text-ink-muted">{content.cover.eyebrow}</p>
          <p className="font-display text-lg tracking-[0.2em] text-ink-muted">{formatNumericDate(firstEvent.start)}</p>
        </m.div>

        <div>
          <m.p className="eyebrow text-ivory/80 lg:hidden" {...enter(0.5)}>
            {content.cover.eyebrow}
          </m.p>
          <m.p
            className="mt-4 font-display text-[clamp(3.5rem,17vw,5.25rem)] leading-[0.9] font-light italic lg:mt-0 lg:text-[clamp(5.5rem,9vw,9.5rem)] lg:leading-[0.86]"
            {...enter(0.65)}
          >
            {content.groom.nickname}
            <span className="mx-3 text-accent-soft lg:mx-0 lg:block lg:text-accent">&amp;</span>
            <br className="lg:hidden" />
            {content.bride.nickname}
          </m.p>
          <m.div className="mt-6 flex items-center gap-4 lg:mt-12" {...enter(0.85)}>
            <span className="h-px w-10 bg-ivory/60 lg:w-16 lg:bg-line" aria-hidden />
            <p className="text-sm tracking-wide text-ivory/90 lg:text-base lg:text-ink-muted">{formatDate(firstEvent.start)}</p>
          </m.div>
        </div>

        <m.p className="hidden max-w-[36ch] text-sm leading-relaxed text-ink-muted lg:block" {...enter(1)}>
          {content.meta.description}
        </m.p>
      </div>
    </section>
  );
}
