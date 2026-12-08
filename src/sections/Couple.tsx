import { content, type Person } from "../content";
import { Instagram } from "../components/Icons";
import { Mount } from "../components/Mount";
import { Picture } from "../components/Picture";
import { SectionTitle } from "../components/SectionTitle";
import { images, type ImageAsset } from "../lib/images";

function Profile({ person, image, role }: { person: Person; image: ImageAsset; role: string }) {
  return (
    <article>
      <Mount tone="shade" framed label={role.charAt(0).toUpperCase() + role.slice(1)}>
        <Picture
          image={image}
          alt={`Foto ${person.nickname}, ${role}`}
          sizes="(min-width: 1024px) 440px, (min-width: 768px) 42vw, 92vw"
          className="aspect-[4/5] w-full object-cover"
        />
      </Mount>
      <h3 className="mt-6 font-display text-[1.875rem] leading-tight font-medium lg:mt-8 lg:text-[2.25rem]">{person.fullName}</h3>
      <p className="mt-2 text-base leading-relaxed text-ink-soft">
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

        {/* Desktop: the two portraits face each other; the bride's is set lower to break the grid. */}
        <div className="mt-12 grid gap-14 md:grid-cols-2 md:gap-10 lg:mt-16 lg:gap-x-24">
          <Profile person={content.groom} image={images.groom} role="mempelai pria" />
          <div className="md:mt-32">
            <Profile person={content.bride} image={images.bride} role="mempelai wanita" />
          </div>
        </div>
      </div>
    </section>
  );
}
