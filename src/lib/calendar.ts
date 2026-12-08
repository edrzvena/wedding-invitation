import { content, type EventInfo } from "../content";

const title = (event: EventInfo) => `${event.title}: ${content.groom.nickname} & ${content.bride.nickname}`;
const location = (event: EventInfo) => `${event.venue}, ${event.address}`;

/** 2027-05-15T08:00:00+07:00 → 20270515T010000Z */
const toUtcStamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function googleCalendarUrl(event: EventInfo): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title(event),
    dates: `${toUtcStamp(event.start)}/${toUtcStamp(event.end)}`,
    location: location(event),
    details: `${content.meta.title}\n${event.mapsUrl}`,
    ctz: content.meta.timeZone,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

const escapeIcs = (text: string) => text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** data: URL for an .ics file (works for Apple Calendar & Outlook, no JavaScript download needed). */
export function icsDataUrl(event: EventInfo): string {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//wedding-invitation//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.id}-${toUtcStamp(event.start)}@wedding-invitation`,
    `DTSTAMP:${toUtcStamp(new Date().toISOString())}`,
    `DTSTART:${toUtcStamp(event.start)}`,
    `DTEND:${toUtcStamp(event.end)}`,
    `SUMMARY:${escapeIcs(title(event))}`,
    `LOCATION:${escapeIcs(location(event))}`,
    `DESCRIPTION:${escapeIcs(event.mapsUrl)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}
