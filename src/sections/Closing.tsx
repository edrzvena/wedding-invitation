import { content, type Person } from "../content";
import { addressTo } from "../lib/address";
import { formatDate } from "../lib/format";

function Family({ person }: { person: Person }) {
  return (
    <p className="text-base leading-relaxed text-paper/80">
      <span className="block text-sm text-paper/60">{content.closing.familyPrefix}</span>
      {person.father}
      <br />
      dan {person.mother}
    </p>
  );
}

export function Closing({ guestName }: { guestName: string | null }) {
  return (
    <footer className="bg-night px-6 pt-20 pb-[max(3.5rem,env(safe-area-inset-bottom))] text-center text-paper lg:pt-32 lg:pb-24">
      <p className="mx-auto max-w-[40ch] text-base leading-relaxed text-pretty text-paper/75 lg:text-lg">
        {addressTo(content.closing.text, guestName)}
      </p>
      <p className="mt-10 text-sm text-paper/60">{content.closing.signoff}</p>
      <p className="mt-3 font-display text-[3rem] leading-none font-normal md:text-6xl lg:text-[6rem]">
        {content.groom.nickname} &amp; {content.bride.nickname}
      </p>
      {/* Both families, as on a printed invitation: the groom's on the left, the bride's on the right. */}
      <div className="mx-auto mt-10 grid max-w-2xl gap-6 sm:grid-cols-2 lg:mt-14">
        <Family person={content.groom} />
        <Family person={content.bride} />
      </div>
      {content.closing.alsoInviting.enabled && content.closing.alsoInviting.names.length > 0 && (
        <div className="mx-auto mt-12 max-w-2xl lg:mt-16">
          <p className="text-sm text-paper/60">{content.closing.alsoInviting.title}</p>
          <ul className="mt-3 space-y-1 text-base leading-relaxed text-paper/80">
            {content.closing.alsoInviting.names.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-12 text-sm text-paper/60">{formatDate(content.events[0]!.start)}</p>
    </footer>
  );
}
