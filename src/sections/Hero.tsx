import { content } from "../content";
import { Picture } from "../components/Picture";
import { images } from "../lib/images";
import { formatDate } from "../lib/format";

const firstEvent = content.events[0]!;

export function Hero() {
  return (
    <section aria-label="Pembuka" className="relative h-svh min-h-[560px] overflow-hidden bg-ink text-ivory">
      <Picture
        image={images.hero}
        alt={`Foto ${content.groom.nickname} dan ${content.bride.nickname}`}
        sizes="(min-width: 480px) 480px, 100vw"
        priority
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-b from-ink/30 via-transparent to-ink/85" aria-hidden />

      <div className="absolute inset-x-0 bottom-0 px-7 pb-[max(3rem,env(safe-area-inset-bottom))]">
        <p className="eyebrow text-ivory/80">{content.cover.eyebrow}</p>
        <p className="mt-4 font-display text-[clamp(3.5rem,17vw,5.25rem)] leading-[0.9] font-light italic">
          {content.groom.nickname}
          <span className="mx-3 text-accent-soft">&amp;</span>
          <br />
          {content.bride.nickname}
        </p>
        <div className="mt-6 flex items-center gap-4">
          <span className="h-px w-10 bg-ivory/60" aria-hidden />
          <p className="text-sm tracking-wide text-ivory/90">{formatDate(firstEvent.start)}</p>
        </div>
      </div>
    </section>
  );
}
