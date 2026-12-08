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
      <div className={`relative w-[78%] ${right ? "mr-1" : "ml-1"}`}>
        {/* Offset hairline frame: a quiet editorial detail instead of floral ornaments. */}
        <div
          className={`absolute inset-0 translate-y-3 border border-line ${right ? "-translate-x-3" : "translate-x-3"}`}
          aria-hidden
        />
        <Picture
          image={image}
          alt={`Foto ${person.nickname}`}
          sizes="(min-width: 480px) 360px, 78vw"
          className="relative aspect-[4/5] w-full object-cover"
        />
      </div>

      <h3 className="mt-9 font-display text-[2.25rem] leading-tight font-normal">{person.fullName}</h3>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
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
    <section aria-labelledby="couple-title" className="px-7 py-24">
      <Reveal>
      <figure className="mb-24 text-center">
        <span className="font-display text-5xl leading-none text-accent" aria-hidden>
          “
        </span>
        <blockquote className="-mt-2 font-display text-[1.375rem] leading-snug font-light text-pretty italic">
          {content.quote.text}
        </blockquote>
        <figcaption className="eyebrow mt-6 text-ink-muted">{content.quote.source}</figcaption>
      </figure>
      </Reveal>

      <SectionTitle index={index} id="couple-title" label={content.couple.label} title={content.couple.title} />
      <Reveal>
        <p className="mt-6 max-w-[34ch] text-[0.9375rem] leading-relaxed text-ink-muted">{content.couple.intro}</p>
      </Reveal>

      <div className="mt-14 space-y-6">
        <Reveal>
          <Profile person={content.groom} image={images.groom} align="left" />
        </Reveal>
        <p className="py-2 text-center font-display text-7xl leading-none font-light text-accent italic" aria-hidden>
          &amp;
        </p>
        <Reveal>
          <Profile person={content.bride} image={images.bride} align="right" />
        </Reveal>
      </div>
    </section>
  );
}
