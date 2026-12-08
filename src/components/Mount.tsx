import type { ReactNode } from "react";

/**
 * A photo mounted like a framed print. Three details borrowed from real picture framing:
 * - the mat: an even paper margin around the photo, wider at the bottom as framers cut it;
 * - the bevel: the cut edge of the mat shows as a thin bright line around the photo, with the
 *   faintest line outside it where the cut meets the mat;
 * - the inscription: an optional label set small in the wider bottom margin, like the title
 *   written on a mount under a print.
 * No drop shadow, no offset frame. `tone` is the mat colour, chosen to contrast with the section.
 */
export function Mount({ tone, label, children }: { tone: "paper" | "shade"; label?: string; children: ReactNode }) {
  return (
    <div className={`p-4 sm:p-6 lg:p-8 ${label ? "pb-0 sm:pb-0 lg:pb-0" : "pb-6 sm:pb-9 lg:pb-12"} ${tone === "paper" ? "bg-paper" : "bg-paper-shade"}`}>
      <div className="shadow-[0_0_0_3px_#fff,0_0_0_4px_rgb(27_35_51/0.1)]">{children}</div>
      {label && (
        <p className="py-4 text-center font-display text-[0.9375rem] leading-none text-ink-soft sm:py-5 lg:py-6 lg:text-base">{label}</p>
      )}
    </div>
  );
}
