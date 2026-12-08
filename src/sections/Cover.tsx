import { useEffect, useRef, useState } from "react";
import { content } from "../content";
import { formatDate } from "../lib/format";
import { playCoverReveal, REVEAL_TOTAL } from "../lib/coverReveal";

interface CoverProps {
  guestName: string | null;
  onOpen: () => void;
  /** Called once the cover has fully lifted, so it can unmount. */
  onClosed: () => void;
}

const firstEvent = content.events[0]!;

/**
 * Full-screen cover set like the front of a printed card. Text only, so it paints instantly;
 * opening cuts a print-sized window over the hero photo, then widens it until the paper is gone.
 */
export function Cover({ guestName, onOpen, onClosed }: CoverProps) {
  const [lifting, setLifting] = useState(false);
  const coverRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const name = guestName ?? content.cover.fallbackGuest;

  // Safety net: the animation's promise can stall (e.g. the tab was backgrounded mid-animation).
  useEffect(() => {
    if (!lifting) return;
    const id = setTimeout(onClosed, REVEAL_TOTAL + 600);
    return () => clearTimeout(id);
  }, [lifting, onClosed]);

  const open = () => {
    if (lifting) return;
    setLifting(true);
    onOpen();
    const cover = coverRef.current;
    const text = textRef.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !cover || !text || !cover.animate) {
      onClosed();
      return;
    }
    playCoverReveal(cover, text).then(onClosed, onClosed);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cover-names"
      ref={coverRef}
      className={`fixed inset-0 z-50 overflow-hidden bg-paper ${lifting ? "pointer-events-none" : ""}`}
    >
      {/* The card itself: a scan of real paper fibres (public/textures), multiplied in very faintly. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[url(/textures/paper.webp)] bg-cover bg-center opacity-40 mix-blend-multiply" />
      <div
        ref={textRef}
        className="relative mx-auto flex h-full max-w-[560px] flex-col items-center px-8 pt-[max(3.5rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))] text-center"
      >
        <p className="text-sm text-ink-soft">{content.cover.kicker}</p>

        <div className="flex flex-1 flex-col items-center justify-center">
          <h1 id="cover-names" className="font-display leading-[0.95] font-normal">
            <span className="block text-[clamp(3.75rem,19vw,6rem)] lg:text-[clamp(6rem,11vh,8rem)]">{content.groom.nickname}</span>
            <span className="my-2 block text-[clamp(1.75rem,8vw,2.5rem)] text-ink-soft lg:my-3">&amp;</span>
            <span className="block text-[clamp(3.75rem,19vw,6rem)] lg:text-[clamp(6rem,11vh,8rem)]">{content.bride.nickname}</span>
          </h1>
          <p className="mt-8 text-base text-ink-soft">{formatDate(firstEvent.start)}</p>
        </div>

        <div className="w-full">
          <p className="text-sm text-ink-soft">{content.cover.salutation}</p>
          {/* key re-triggers the fade when the real name replaces the generic greeting */}
          <p key={name} className="mt-2 animate-[fade-in_300ms_ease-out] font-display text-[1.75rem] leading-tight text-balance" aria-live="polite">
            {name}
          </p>
          <p className="mx-auto mt-3 max-w-[32ch] text-sm leading-relaxed text-ink-soft">{content.cover.note}</p>
          <button type="button" onClick={open} className="btn-primary mt-8 w-full sm:w-auto sm:min-w-64">
            {content.cover.openButton}
          </button>
        </div>
      </div>
    </div>
  );
}
