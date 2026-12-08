import { content } from "../content";
import { Picture } from "../components/Picture";
import { SplitSection } from "../components/SplitSection";
import { images } from "../lib/images";

export function Story() {
  return (
    <SplitSection id="story-title" title={content.story.title} className="bg-paper-shade">
      <ol className="space-y-16 lg:space-y-24">
        {content.story.items.map((moment, i) => {
          const photo = images.story[i];
          return (
            <li key={moment.title}>
              {photo && (
                <Picture
                  image={photo}
                  alt={`${moment.title}, ${moment.date}`}
                  sizes="(min-width: 1024px) 640px, 100vw"
                  className="mb-6 aspect-[3/2] w-full object-cover lg:mb-8"
                />
              )}
              <p className="text-sm text-ink-soft">{moment.date}</p>
              <h3 className="mt-1 font-display text-[1.75rem] leading-tight font-medium lg:text-[2.25rem]">{moment.title}</h3>
              <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-ink-soft">{moment.text}</p>
            </li>
          );
        })}
      </ol>
    </SplitSection>
  );
}
