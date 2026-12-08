import type { ReactNode } from "react";
import { SectionTitle } from "./SectionTitle";

interface SplitSectionProps {
  /** id of the h2, also used for aria-labelledby */
  id: string;
  index: number;
  label: string;
  title: string;
  intro?: ReactNode;
  className?: string;
  sectionId?: string;
  children: ReactNode;
}

/**
 * Editorial spread: on phones the title sits above the content; on desktop it moves into a
 * sticky left column (like a magazine running head) and the content fills the right.
 */
export function SplitSection({ id, index, label, title, intro, className = "", sectionId, children }: SplitSectionProps) {
  return (
    <section id={sectionId} aria-labelledby={id} className={`relative py-24 lg:py-36 ${className}`}>
      <div className="page lg:grid lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <SectionTitle index={index} id={id} label={label} title={title} intro={intro} />
          </div>
        </div>
        <div className="mt-12 lg:col-span-7 lg:col-start-6 lg:mt-2">{children}</div>
      </div>
    </section>
  );
}
