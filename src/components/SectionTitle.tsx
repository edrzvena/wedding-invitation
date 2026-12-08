import { Reveal } from "./Reveal";

interface SectionTitleProps {
  /** Editorial section number, e.g. 1 → "01" */
  index: number;
  label: string;
  title: string;
  id?: string;
  align?: "left" | "center";
}

export function SectionTitle({ index, label, title, id, align = "left" }: SectionTitleProps) {
  const centered = align === "center";
  return (
    <Reveal>
    <header className={centered ? "text-center" : ""}>
      <div className={`flex items-center gap-4 text-ink-muted ${centered ? "justify-center" : ""}`}>
        <span className="font-display text-lg text-accent italic">{String(index).padStart(2, "0")}</span>
        <span className="h-px w-10 bg-line" aria-hidden />
        <span className="eyebrow">{label}</span>
      </div>
      <h2 id={id} className="mt-5 font-display text-[2.75rem] leading-[1.02] font-light tracking-tight text-balance">
        {title}
      </h2>
    </header>
    </Reveal>
  );
}
