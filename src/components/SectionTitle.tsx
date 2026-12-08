import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

interface SectionTitleProps {
  /** Editorial section number, e.g. 1 → "01" */
  index: number;
  label: string;
  title: string;
  id?: string;
  /** Short paragraph under the title. */
  intro?: ReactNode;
}

export function SectionTitle({ index, label, title, id, intro }: SectionTitleProps) {
  return (
    <Reveal>
      <header>
        <div className="flex items-center gap-4 text-ink-muted">
          <span className="font-display text-lg text-accent italic lg:text-xl">{String(index).padStart(2, "0")}</span>
          <span className="h-px w-10 bg-line lg:w-14" aria-hidden />
          <span className="eyebrow">{label}</span>
        </div>
        <h2
          id={id}
          className="mt-5 font-display text-[2.75rem] leading-[1.02] font-light tracking-tight text-balance md:text-[3.5rem] lg:mt-7 lg:text-[4.25rem]"
        >
          {title}
        </h2>
        {intro && (
          <p className="mt-6 max-w-[34ch] text-[0.9375rem] leading-relaxed text-ink-muted lg:mt-8 lg:text-base">{intro}</p>
        )}
      </header>
    </Reveal>
  );
}
