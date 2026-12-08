import { content } from "../content";
import { Picture } from "../components/Picture";
import { Reveal } from "../components/Reveal";
import { SplitSection } from "../components/SplitSection";
import { images } from "../lib/images";

export function Story({ index }: { index: number }) {
  const { items } = content.story;

  return (
    <SplitSection id="story-title" index={index} label={content.story.label} title={content.story.title}>
      {/* A single hairline runs down the left edge; each moment hangs off it like a magazine timeline. */}
      <ol className="relative space-y-16 border-l border-line pl-7 lg:space-y-24 lg:pl-12">
        {items.map((moment, i) => {
          const photo = images.story[i];
          return (
            <li key={moment.title} className="relative">
              <span className="absolute top-1.5 -left-[calc(1.75rem+4.5px)] size-2 rotate-45 bg-accent lg:-left-[calc(3rem+4.5px)]" aria-hidden />
              <Reveal>
                <p className="eyebrow text-accent">{moment.date}</p>
                <h3 className="mt-3 font-display text-[1.875rem] leading-tight italic lg:text-[2.5rem]">{moment.title}</h3>
                <p className="mt-3 max-w-[52ch] text-[0.9375rem] leading-relaxed text-ink-muted lg:text-base">{moment.text}</p>
                {photo && (
                  <Picture
                    image={photo}
                    alt={`${moment.title}, ${moment.date}`}
                    sizes="(min-width: 1024px) 620px, 85vw"
                    className="mt-6 aspect-[4/3] w-full object-cover lg:mt-8 lg:aspect-[16/10]"
                  />
                )}
              </Reveal>
            </li>
          );
        })}
      </ol>
    </SplitSection>
  );
}
