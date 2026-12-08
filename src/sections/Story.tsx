import { content } from "../content";
import { Picture } from "../components/Picture";
import { Reveal } from "../components/Reveal";
import { SectionTitle } from "../components/SectionTitle";
import { images } from "../lib/images";

export function Story({ index }: { index: number }) {
  const { items } = content.story;

  return (
    <section aria-labelledby="story-title" className="px-7 py-24">
      <SectionTitle index={index} id="story-title" label={content.story.label} title={content.story.title} />

      {/* A single hairline runs down the left edge; each moment hangs off it like a magazine timeline. */}
      <ol className="relative mt-14 space-y-16 border-l border-line pl-7">
        {items.map((moment, i) => {
          const photo = images.story[i];
          return (
            <li key={moment.title} className="relative">
              <span className="absolute top-1.5 -left-[calc(1.75rem+4.5px)] size-2 rotate-45 bg-accent" aria-hidden />
              <Reveal>
                <p className="eyebrow text-accent">{moment.date}</p>
                <h3 className="mt-3 font-display text-[1.875rem] leading-tight italic">{moment.title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-muted">{moment.text}</p>
                {photo && (
                  <Picture
                    image={photo}
                    alt={`${moment.title}, ${moment.date}`}
                    sizes="(min-width: 480px) 400px, 85vw"
                    className="mt-6 aspect-[4/3] w-full object-cover"
                  />
                )}
              </Reveal>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
