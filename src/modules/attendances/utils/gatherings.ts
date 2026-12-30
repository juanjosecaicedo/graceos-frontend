import type { Gathering, GatheringRef } from "../types/gatherings";

const language = (locale: string) => (locale === "en" ? "en-US" : "es-CO");
const toDate = (date: string) => new Date(`${date}T00:00:00`);
const toIso = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");

export const getRef = ({ service_id, event_id, date }: Gathering): GatheringRef =>
  event_id ? { event_id } : { service_id: service_id!, date };

export const refKey = (ref: GatheringRef) =>
  "event_id" in ref ? `event-${ref.event_id}` : `service-${ref.service_id}-${ref.date}`;

export function takeHref(locale: string, ref: GatheringRef, scan = false) {
  const params = new URLSearchParams(Object.entries(ref).map(([key, value]) => [key, String(value)]));
  if (scan) params.set("scan", "1");
  return `/${locale}/attendance/take?${params}`;
}

/** `null` when the URL does not say which gathering. */
export function parseRef(params: URLSearchParams): GatheringRef | null {
  const event_id = Number(params.get("event_id"));
  if (event_id) return { event_id };
  const service_id = Number(params.get("service_id"));
  const date = params.get("date") ?? "";
  return service_id && /^\d{4}-\d{2}-\d{2}$/.test(date) ? { service_id, date } : null;
}

/** The gathering someone most likely wants to take now: today's, or the last one. */
export function pickCurrent(gatherings: Gathering[], now = new Date()) {
  const open = gatherings.filter(({ status }) => status !== "upcoming" && status !== "cancelled");
  const today = open.filter(({ date }) => date === toIso(now));
  const soon = `${String(now.getHours() + 1).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  // Newest first: the last of today's that has started or is about to.
  return today.find(({ start_time }) => start_time <= soon) ?? today.at(-1) ?? open[0];
}

/** Of what is still to come, only the next one: the rest would push down what matters now. */
export function withoutLaterOnes(gatherings: Gathering[]) {
  const next = gatherings.findLast(({ status }) => status === "upcoming");
  return gatherings.filter((gathering) => gathering.status !== "upcoming" || gathering === next);
}

/** Groups by week, keeping the order, under the Monday that starts it. */
export function groupByWeek(gatherings: Gathering[]) {
  const weeks = new Map<string, Gathering[]>();
  for (const gathering of gatherings) {
    const monday = toDate(gathering.date);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const key = toIso(monday);
    weeks.set(key, [...(weeks.get(key) ?? []), gathering]);
  }
  return [...weeks].map(([monday, items]) => {
    const sunday = toDate(monday);
    sunday.setDate(sunday.getDate() + 6);
    return { monday, sunday: toIso(sunday), items };
  });
}

export const formatRange = (from: string, to: string, locale: string) =>
  new Intl.DateTimeFormat(language(locale), { day: "numeric", month: "long" }).formatRange(toDate(from), toDate(to));

export const formatDay = (date: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  toDate(date).toLocaleDateString(language(locale), options);

export const formatFullDay = (date: string, locale: string) =>
  formatDay(date, locale, { weekday: "long", day: "numeric", month: "long" });

export const formatDayMonth = (date: string, locale: string) => formatDay(date, locale, { day: "numeric", month: "long" });

export const formatTime = (time: string, locale: string) =>
  new Date(`2000-01-01T${time}`).toLocaleTimeString(language(locale), { hour: "numeric", minute: "2-digit" });

export const normalizeText = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
