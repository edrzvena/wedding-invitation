import { content } from "../content";
import { SplitSection } from "../components/SplitSection";
import { addressTo } from "../lib/address";

/** Colour chips like a fabric swatch card: plain rectangles with the colour's name underneath. */
export function DressCode({ guestName }: { guestName: string | null }) {
  const { dressCode } = content;

  return (
    <SplitSection id="dresscode-title" title={dressCode.title} intro={addressTo(dressCode.intro, guestName)}>
      <ul className="grid grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-4">
        {dressCode.swatches.map((swatch) => (
          <li key={swatch.name}>
            {/* Inset ring keeps a pale swatch visible against the paper. */}
            <div className="aspect-[3/4] w-full shadow-[inset_0_0_0_1px_rgb(27_35_51/0.08)]" style={{ backgroundColor: swatch.color }} />
            <p className="mt-3 text-sm leading-snug sm:text-base">{swatch.name}</p>
          </li>
        ))}
      </ul>
      {dressCode.note && <p className="mt-10 max-w-[48ch] text-base leading-relaxed text-ink-soft">{dressCode.note}</p>}
    </SplitSection>
  );
}
