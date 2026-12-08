import type { ReactNode } from "react";

interface MountProps {
  /** Mat colour, chosen to contrast with the section behind it (unframed mounts only). */
  tone: "paper" | "shade";
  /** Optional inscription set small in the wider bottom margin of the mat. */
  label?: string;
  /** Put the mat inside a thin ink moulding with a second, inner mat, like a framed portrait. */
  framed?: boolean;
  children: ReactNode;
}

/**
 * A photo mounted the way a framer would do it:
 * - the mat: an even margin around the photo, wider at the bottom;
 * - the bevel: the cut edge of the mat shows as a thin bright line around the opening;
 * - framed: a thin ink moulding around the mat, the faint shade it casts on the mat's edge, and a
 *   narrow inner mat showing inside the bevel (a "double mat" reveal);
 * - the inscription: an optional label in the bottom margin, like a title written on a mount.
 * No drop shadow outside the frame and no offset frame.
 */
export function Mount({ tone, label, framed = false, children }: MountProps) {
  const matColor = framed ? "bg-white" : tone === "paper" ? "bg-paper" : "bg-paper-shade";
  const mat = (
    <div
      className={`${matColor} p-4 sm:p-6 lg:p-8 ${label ? "pb-0 sm:pb-0 lg:pb-0" : "pb-6 sm:pb-9 lg:pb-12"} ${
        framed ? "shadow-[inset_0_2px_4px_rgb(20_26_38/0.14)]" : ""
      }`}
    >
      <div className={`shadow-[0_0_0_3px_#fff,0_0_0_4px_rgb(27_35_51/0.12)] ${framed ? "bg-ink p-1.5 lg:p-2" : ""}`}>{children}</div>
      {label && (
        <p className="py-4 text-center font-display text-[0.9375rem] leading-none text-ink-soft sm:py-5 lg:py-6 lg:text-base">{label}</p>
      )}
    </div>
  );

  if (!framed) return mat;
  // The moulding: ink with a faint lighter lip on its inner edge, as light catches a wood profile.
  return <div className="bg-ink p-[7px] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)] lg:p-[10px]">{mat}</div>;
}
