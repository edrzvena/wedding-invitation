import { useEffect, useState } from "react";
import { content } from "../content";
import { ArrowRight } from "../components/Icons";
import { formatNumericDate } from "../lib/format";

interface CoverProps {
  guestName: string | null;
  onOpen: () => void;
  /** Called once the curtain has fully lifted, so the cover can unmount. */
  onClosed: () => void;
}

const firstEvent = content.events[0]!;

/**
 * Full-screen typographic cover. Text-only on purpose: it paints instantly (fast LCP) and the
 * hero photo underneath is revealed when the curtain lifts.
 */
export function Cover({ guestName, onOpen, onClosed }: CoverProps) {
  const [lifting, setLifting] = useState(false);
  const name = guestName ?? content.cover.fallbackGuest;

  // Safety net: transitionend can be skipped (e.g. the tab was backgrounded mid-animation).
  useEffect(() => {
    if (!lifting) return;
    const id = setTimeout(onClosed, 1600);
    return () => clearTimeout(id);
  }, [lifting, onClosed]);

  const open = () => {
    if (lifting) return;
    setLifting(true);
    onOpen();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) onClosed();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cover-names"
      className={`fixed inset-0 z-50 overflow-hidden bg-ivory transition-transform duration-[1200ms] ease-curtain motion-reduce:transition-none ${
        lifting ? "-translate-y-full" : ""
      }`}
      onTransitionEnd={(e) => e.target === e.currentTarget && lifting && onClosed()}
    >
      <div
        className={`mx-auto flex h-full max-w-[480px] flex-col lg:max-w-[640px] items-center px-8 pt-[max(3.5rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))] text-center transition-opacity duration-500 ${
          lifting ? "opacity-0" : ""
        }`}
      >
        <p className="eyebrow text-ink-muted">{content.cover.eyebrow}</p>

        <div className="flex flex-1 flex-col items-center justify-center">
          <h1 id="cover-names" className="font-display leading-[0.86] font-light italic">
            <span className="block text-[clamp(4rem,22vw,6.5rem)] lg:text-[clamp(6.5rem,11vh,9rem)]">{content.groom.nickname}</span>
            <span className="my-1 block text-[clamp(2.5rem,12vw,3.5rem)] text-accent lg:text-[clamp(3.5rem,6vh,5rem)]">&amp;</span>
            <span className="block text-[clamp(4rem,22vw,6.5rem)] lg:text-[clamp(6.5rem,11vh,9rem)]">{content.bride.nickname}</span>
          </h1>
          <p className="mt-8 font-display text-lg tracking-[0.2em] text-ink-muted">{formatNumericDate(firstEvent.start)}</p>
        </div>

        <div className="w-full">
          <div className="mx-auto mb-6 h-px w-12 bg-line" aria-hidden />
          <p className="text-sm text-ink-muted">{content.cover.salutation}</p>
          {/* key re-triggers the fade when the real name replaces the generic greeting */}
          <p key={name} className="animate-[fade-in_600ms_ease-out] mt-2 font-display text-[1.75rem] leading-tight text-balance" aria-live="polite">
            {name}
          </p>
          <p className="mx-auto mt-3 max-w-[30ch] text-xs leading-relaxed text-ink-muted">{content.cover.note}</p>
          <button type="button" onClick={open} className="btn-solid mt-8 w-full lg:mx-auto lg:max-w-sm">
            {content.cover.openButton}
            <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}
