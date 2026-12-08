import { content } from "../content";
import { SplitSection } from "../components/SplitSection";
import { formatDate } from "../lib/format";

/** The reception programme, set like a printed order of events: times in the display face, one line each. */
export function Rundown() {
  const { rundown } = content;
  const event = content.events.find((e) => e.id === rundown.event);

  return (
    <SplitSection
      id="rundown-title"
      title={rundown.title}
      intro={event ? `${event.title}, ${formatDate(event.start)}. ${event.venue}.` : undefined}
      className="bg-paper-shade"
    >
      <ol className="divide-y divide-rule border-y border-rule">
        {rundown.items.map((item) => (
          <li key={`${item.time}-${item.title}`} className="grid grid-cols-[5.5rem_1fr] items-baseline gap-4 py-5 lg:grid-cols-[8rem_1fr] lg:py-6">
            <span className="font-display text-[1.75rem] leading-none lg:text-[2.25rem]">{item.time}</span>
            <span className="text-base leading-snug lg:text-lg">{item.title}</span>
          </li>
        ))}
      </ol>
    </SplitSection>
  );
}
