import { content } from "../content";

const timeZone = content.meta.timeZone;

const dateFormat = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone });
const dayFormat = new Intl.DateTimeFormat("id-ID", { day: "2-digit", timeZone });
const weekdayFormat = new Intl.DateTimeFormat("id-ID", { weekday: "long", timeZone });
const monthYearFormat = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone });
const timeFormat = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone });
const numericFormat = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "2-digit", year: "numeric", timeZone });
const relativeFormat = new Intl.RelativeTimeFormat("id-ID", { numeric: "auto" });

/** "Sabtu, 15 Mei 2027" */
export const formatDate = (iso: string) => dateFormat.format(new Date(iso));
/** "15" */
export const formatDay = (iso: string) => dayFormat.format(new Date(iso));
/** "Sabtu" */
export const formatWeekday = (iso: string) => weekdayFormat.format(new Date(iso));
/** "Mei 2027" */
export const formatMonthYear = (iso: string) => monthYearFormat.format(new Date(iso));
/** "15 · 05 · 2027" */
export const formatNumericDate = (iso: string) => numericFormat.format(new Date(iso)).replaceAll("/", " · ");
/** "08.00 – 10.00 WIB" */
export const formatTimeRange = (start: string, end: string) =>
  `${timeFormat.format(new Date(start))} – ${timeFormat.format(new Date(end))} ${content.meta.timezoneLabel}`;

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

/** "5 menit yang lalu", "kemarin", "baru saja" */
export function formatRelative(iso: string, now = Date.now()): string {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "";
  const seconds = Math.round((time - now) / 1000);
  if (Math.abs(seconds) < 60) return "baru saja";
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return relativeFormat.format(Math.round(seconds / size), unit);
  }
  return "baru saja";
}
