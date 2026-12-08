import { content } from "../content";
import { formatDate } from "../lib/format";

export function Closing() {
  return (
    <footer className="bg-night px-6 pt-20 pb-[max(3.5rem,env(safe-area-inset-bottom))] text-center text-paper lg:pt-32 lg:pb-24">
      <p className="mx-auto max-w-[40ch] text-base leading-relaxed text-paper/75 lg:text-lg">{content.closing.text}</p>
      <p className="mt-10 text-sm text-paper/60">{content.closing.signoff}</p>
      <p className="mt-3 font-display text-[3rem] leading-none font-normal md:text-6xl lg:text-[6rem]">
        {content.groom.nickname} &amp; {content.bride.nickname}
      </p>
      <p className="mt-6 text-sm text-paper/60">{formatDate(content.events[0]!.start)}</p>
    </footer>
  );
}
