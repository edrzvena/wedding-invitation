import { content, type Person } from "../content";
import { Instagram } from "../components/Icons";
import { Picture } from "../components/Picture";
import { SectionTitle } from "../components/SectionTitle";
import { images, type ImageAsset } from "../lib/images";

/**
 * One page of the spread: the portrait runs to the edges of its half, the first name is set at
 * display size under it, then the full name and parents as on the printed card.
 */
function Profile({ person, image, role, left }: { person: Person; image: ImageAsset; role: string; left?: boolean }) {
  return (
    <article>
      <Picture
        image={image}
        alt={`Foto ${person.nickname}, ${role}`}
        sizes="(min-width: 768px) 50vw, 100vw"
        className="aspect-[4/5] w-full object-cover md:aspect-[3/4] lg:max-h-[94svh]"
      />
      {/* The left page's text lines up with the page column above (same inset as `.page`). */}
      <div
        className={`px-6 pt-8 md:px-12 lg:pt-12 ${left ? "lg:pr-16 lg:pl-[max(4rem,calc((100vw-1240px)/2+4rem))]" : "lg:px-16"}`}
      >
        <p aria-hidden className="font-display text-[clamp(4.5rem,22vw,6rem)] leading-[0.9] tracking-[-0.02em] md:text-[clamp(5rem,9vw,8.5rem)]">
          {person.nickname}
        </p>
        <h3 className="mt-5 font-display text-[1.625rem] leading-tight font-medium lg:mt-7 lg:text-[2rem]">{person.fullName}</h3>
        <p className="mt-2 max-w-[40ch] text-base leading-relaxed text-ink-soft lg:text-[1.0625rem]">
          {person.relation} {person.father} dan {person.mother}
        </p>
        {person.instagram && (
          <a
            href={`https://instagram.com/${person.instagram}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link mt-3 inline-flex min-h-11 items-center gap-2 text-sm"
          >
            <Instagram />@{person.instagram}
          </a>
        )}
      </div>
    </article>
  );
}

export function Couple() {
  return (
    <section aria-labelledby="couple-title" className="py-20 lg:py-32">
      <div className="page">
        {/* Desktop: the reference is set large in the left column, the verse in the right. */}
        <figure className="flex max-w-[46rem] flex-col lg:grid lg:max-w-none lg:grid-cols-12 lg:gap-x-10">
          <blockquote className="font-display bodoni-text text-[1.25rem] leading-[1.55] font-normal text-pretty md:text-[1.5rem] lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:text-[1.625rem]">
            {content.quote.text}
          </blockquote>
          <figcaption className="mt-5 text-sm text-ink-soft lg:col-span-4 lg:row-start-1 lg:mt-0 lg:font-display lg:text-[3.25rem] lg:leading-none lg:text-ink">
            {content.quote.source}
          </figcaption>
        </figure>

        <div className="mt-20 lg:mt-32">
          <SectionTitle id="couple-title" title={content.couple.title} intro={content.couple.intro} />
        </div>
      </div>

      {/* A two-page spread: groom on the left page, bride on the right, edge to edge with a
          narrow gutter between them like the fold of a book. Stacked on phones. */}
      <div className="mt-12 grid gap-16 md:grid-cols-2 md:gap-2 lg:mt-16">
        <Profile person={content.groom} image={images.groom} role="mempelai pria" left />
        <Profile person={content.bride} image={images.bride} role="mempelai wanita" />
      </div>
    </section>
  );
}
