import { content } from "../content";
import { Mount } from "../components/Mount";
import { Picture } from "../components/Picture";
import { SectionTitle } from "../components/SectionTitle";
import { images } from "../lib/images";

/**
 * Each moment carries its year as a large figure. On desktop the year holds in the left column
 * while its moment scrolls past, so the column reads like a running date line.
 */
export function Story() {
  return (
    <section aria-labelledby="story-title" className="bg-paper-shade py-20 lg:py-32">
      <div className="page">
        <SectionTitle id="story-title" title={content.story.title} />

        <ol className="mt-12 space-y-20 lg:mt-20 lg:space-y-32">
          {content.story.items.map((moment, i) => {
            const photo = images.story[i];
            const year = moment.date.match(/\d{4}/)?.[0];
            return (
              <li key={moment.title} className="lg:grid lg:grid-cols-12 lg:gap-x-10">
                <div className="lg:col-span-4">
                  {year && (
                    // The full date is repeated below for screen readers.
                    <p aria-hidden className="font-display text-[clamp(4.5rem,24vw,6rem)] leading-[0.85] tracking-[-0.02em] lg:sticky lg:top-24 lg:text-[8.5rem]">
                      {year}
                    </p>
                  )}
                </div>
                <div className="mt-6 lg:col-span-7 lg:col-start-6 lg:mt-3">
                  {photo && (
                    <div className="mb-6 lg:mb-8">
                      <Mount tone="paper">
                        <Picture
                          image={photo}
                          alt={`${moment.title}, ${moment.date}`}
                          sizes="(min-width: 1024px) 600px, 92vw"
                          className="aspect-[3/2] w-full object-cover"
                        />
                      </Mount>
                    </div>
                  )}
                  <p className="text-sm text-ink-soft">{moment.date}</p>
                  <h3 className="mt-1 font-display text-[1.75rem] leading-tight font-medium lg:text-[2.25rem]">{moment.title}</h3>
                  <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-ink-soft">{moment.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
