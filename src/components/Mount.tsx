import type { ReactNode } from "react";

/**
 * A photo mounted like a print in a passe-partout: an even paper margin, slightly heavier at the
 * bottom as framers do. No shadow, no offset frame. `tone` is the mat colour, chosen to contrast
 * with the section behind it.
 */
export function Mount({ tone, children }: { tone: "paper" | "shade"; children: ReactNode }) {
  return (
    <div className={`p-3 pb-4 sm:p-4 sm:pb-6 lg:p-6 lg:pb-8 ${tone === "paper" ? "bg-paper" : "bg-paper-shade"}`}>{children}</div>
  );
}
