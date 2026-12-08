import { content } from "../content";
import { Reveal } from "../components/Reveal";
import { formatNumericDate } from "../lib/format";

export function Closing() {
  return (
    <footer className="bg-ink px-7 pt-24 pb-[max(4rem,env(safe-area-inset-bottom))] text-center text-ivory lg:pt-40 lg:pb-28">
      <Reveal>
      <p className="mx-auto max-w-[32ch] text-[0.9375rem] leading-relaxed text-ivory/75 lg:max-w-[44ch] lg:text-lg">{content.closing.text}</p>
      <p className="mt-12 text-sm text-ivory/60">{content.closing.signoff}</p>
      <p className="mt-4 font-display text-[3.25rem] leading-none font-light italic md:text-7xl lg:text-[8rem]">
        {content.groom.nickname} <span className="text-accent-soft">&amp;</span> {content.bride.nickname}
      </p>
      <div className="mx-auto mt-10 h-px w-12 bg-ivory/30" aria-hidden />
      <p className="mt-6 font-display tracking-[0.2em] text-ivory/60">{formatNumericDate(content.events[0]!.start)}</p>
      </Reveal>
    </footer>
  );
}
