import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { content } from "../content";
import { Picture } from "../components/Picture";
import { images } from "../lib/images";
import { formatDate } from "../lib/format";

const firstEvent = content.events[0]!;
const ease = [0.22, 1, 0.36, 1] as const;

/** Full-bleed hero revealed by the cover curtain, with a light parallax on the photo. */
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
    <section ref={ref} aria-label="Pembuka" className="relative h-svh min-h-[560px] overflow-hidden bg-ink text-ivory">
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
          sizes="(min-width: 480px) 480px, 100vw"
          priority
          className="h-full w-full object-cover"
        />
      </m.div>
      <div className="absolute inset-0 bg-linear-to-b from-ink/30 via-transparent to-ink/85" aria-hidden />

      <div className="absolute inset-x-0 bottom-0 px-7 pb-[max(3rem,env(safe-area-inset-bottom))]">
        <m.p className="eyebrow text-ivory/80" {...enter(0.5)}>
          {content.cover.eyebrow}
        </m.p>
        <m.p className="mt-4 font-display text-[clamp(3.5rem,17vw,5.25rem)] leading-[0.9] font-light italic" {...enter(0.65)}>
          {content.groom.nickname}
          <span className="mx-3 text-accent-soft">&amp;</span>
          <br />
          {content.bride.nickname}
        </m.p>
        <m.div className="mt-6 flex items-center gap-4" {...enter(0.85)}>
          <span className="h-px w-10 bg-ivory/60" aria-hidden />
          <p className="text-sm tracking-wide text-ivory/90">{formatDate(firstEvent.start)}</p>
        </m.div>
      </div>
    </section>
  );
}
