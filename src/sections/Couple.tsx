import { content, type Person } from "../content";
import { Instagram } from "../components/Icons";
import { Picture } from "../components/Picture";
import { Reveal } from "../components/Reveal";
import { SectionTitle } from "../components/SectionTitle";
import { images, type ImageAsset } from "../lib/images";

function Profile({ person, image, align }: { person: Person; image: ImageAsset; align: "left" | "right" }) {
  const right = align === "right";
  return (
    <article className={`flex flex-col ${right ? "items-end text-right" : "items-start"}`}>
      <div className={`relative w-[78%] md:w-[88%] ${right ? "mr-1" : "ml-1"}`}>
        {/* Offset hairline frame: a quiet editorial detail instead of floral ornaments. */}
        <div
          className={`absolute inset-0 translate-y-3 border border-line lg:translate-y-4 ${right ? "-translate-x-3 lg:-translate-x-4" : "translate-x-3 lg:translate-x-4"}`}
          aria-hidden
        />
        <Picture
          image={image}
          alt={`Foto ${person.nickname}`}
          sizes="(min-width: 1024px) 440px, (min-width: 768px) 40vw, 78vw"
          className="relative aspect-[4/5] w-full object-cover"
        />
      </div>

      <h3 className="mt-9 font-display text-[2.25rem] leading-tight font-normal lg:mt-12 lg:text-[2.75rem]">{person.fullName}</h3>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted lg:text-[0.9375rem]">
        {person.relation}
        <br />
        <span className="text-ink">
          {person.father} &amp; {person.mother}
        </span>
      </p>
      {person.instagram && (
        <a
          href={`https://instagram.com/${person.instagram}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-ink-muted transition-colors hover:text-accent"
        >
          <Instagram />@{person.instagram}
        </a>
      )}
    </article>
  );
}

export function Couple({ index }: { index: number }) {
  return (
    <section aria-labelledby="couple-title" className="py-24 lg:py-36">
      <div className="page">
        <Reveal>
          <figure className="mx-auto mb-24 max-w-3xl text-center lg:mb-36">
            <span className="font-display text-5xl leading-none text-accent lg:text-7xl" aria-hidden>
              “
            </span>
            <blockquote className="-mt-2 font-display text-[1.375rem] leading-snug font-light text-pretty italic md:text-[1.75rem] lg:text-[2.125rem] lg:leading-[1.3]">
              {content.quote.text}
            </blockquote>
            <figcaption className="eyebrow mt-6 text-ink-muted lg:mt-8">{content.quote.source}</figcaption>
          </figure>
        </Reveal>

        <SectionTitle index={index} id="couple-title" label={content.couple.label} title={content.couple.title} intro={content.couple.intro} />

        {/* Desktop: the two profiles face each other, the bride set lower for an asymmetric spread. */}
        <div className="mt-14 space-y-6 md:mt-20 md:grid md:grid-cols-[1fr_auto_1fr] md:items-start md:gap-x-8 md:space-y-0 lg:gap-x-14">
          <Reveal>
            <Profile person={content.groom} image={images.groom} align="left" />
          </Reveal>
          <p
            className="py-2 text-center font-display text-7xl leading-none font-light text-accent italic md:self-center md:py-0 lg:text-9xl"
            aria-hidden
          >
            &amp;
          </p>
          <Reveal className="md:mt-40">
            <Profile person={content.bride} image={images.bride} align="right" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
