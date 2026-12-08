import type { ReactNode } from "react";

interface SectionTitleProps {
  title: string;
  id?: string;
  /** Short paragraph under the title. */
  intro?: ReactNode;
}

export function SectionTitle({ title, id, intro }: SectionTitleProps) {
  return (
    <header>
      <h2 id={id} className="font-display text-[2.5rem] leading-[1.05] font-medium text-balance md:text-[3.25rem] lg:text-[3.75rem]">
        {title}
      </h2>
      {intro && <p className="mt-5 max-w-[38ch] text-base leading-relaxed text-ink-soft lg:mt-6 lg:text-[1.0625rem]">{intro}</p>}
    </header>
  );
}
