import type { ReactNode } from "react";
import { SectionTitle } from "./SectionTitle";

interface SplitSectionProps {
  /** id of the h2, also used for aria-labelledby */
  id: string;
  title: string;
  intro?: ReactNode;
  /** Extra content held under the title (in the sticky column on desktop). */
  aside?: ReactNode;
  className?: string;
  sectionId?: string;
  children: ReactNode;
}

/**
 * Phones: title above the content. Desktop: an asymmetric 4/7 split with the title held in a
 * sticky left column while the content scrolls on the right.
 */
export function SplitSection({ id, title, intro, aside, className = "", sectionId, children }: SplitSectionProps) {
  return (
    <section id={sectionId} aria-labelledby={id} className={`py-20 lg:py-32 ${className}`}>
      <div className="page lg:grid lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <SectionTitle id={id} title={title} intro={intro} />
            {aside && <div className="mt-8 lg:mt-12">{aside}</div>}
          </div>
        </div>
        <div className="mt-10 lg:col-span-7 lg:col-start-6 lg:mt-3">{children}</div>
      </div>
    </section>
  );
}
