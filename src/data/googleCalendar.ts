import { addWeeks, addYears, endOfDay, format, isAfter, parseISO } from "date-fns";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import type { CalendarEvent, CalendarEventType } from "@/data/calendar";

const FEED_URL = "https://calendar.google.com/calendar/ical";
const REFRESH_SECONDS = 3600;

/* every event time is stored as the club's local time, so the server and every visitor show the same times */
export const CALENDAR_TIME_ZONE = process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_TIMEZONE ?? "America/New_York";
const CLUB_CLOCK = new Intl.DateTimeFormat("en-CA", {
  timeZone: CALENDAR_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/* put "#workshop", "#social", or "#collab" anywhere in the event desc to override auto parsed tags, and "#rsvp" for rsvp only events */
const DESCRIPTION_TAG = /#(workshop|social|collab(?:oration)?)\b/i;
const TITLE_KEYWORD = /\b(workshop|social|collab(?:oration)?)\b/i;
const RSVP_TAG = /#rsvp\b/i;

type IcsProperty = { params: string; value: string };
type IcsEvent = Record<string, IcsProperty>;

function unescapeText(value: string) {
  return value.replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1").trim();
}

function parseIcsEvents(text: string): IcsEvent[] {
  const unfolded = text.replace(/\r?\n[ \t]/g, "");
  const blocks = unfolded.split("BEGIN:VEVENT").slice(1);

  return blocks.map((block) => {
    const event: IcsEvent = {};
    for (const line of block.split(/\r?\n/)) {
      const colon = line.indexOf(":");
      if (colon === -1) continue;
      const [name, ...params] = line.slice(0, colon).split(";");
      const value = line.slice(colon + 1);
      event[name] = event[name]
        ? { ...event[name], value: `${event[name].value},${value}` }
        : { params: params.join(";"), value };
    }
    return event;
  });
}

function toIsoDate({ params, value }: IcsProperty) {
  const date = `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
  if (params.includes("VALUE=DATE")) return { iso: date, allDay: true };

  const time = `${value.slice(9, 11)}:${value.slice(11, 13)}:${value.slice(13, 15)}`;
  const iso = `${date}T${time}`;
  return { iso: value.endsWith("Z") ? utcToClubTime(`${iso}Z`) : iso, allDay: false };
}

/* turns a UTC time like 2026-12-01T22:00:00Z into club time like 2026-12-01T17:00:00 */
function utcToClubTime(utcIso: string) {
  const parts = Object.fromEntries(CLUB_CLOCK.formatToParts(new Date(utcIso)).map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`;
}

/* the current date in club time, like 2026-12-04 */
export function getClubToday() {
  return utcToClubTime(new Date().toISOString()).slice(0, 10);
}

function shiftWeeks(iso: string, weeks: number) {
  return format(addWeeks(parseISO(iso), weeks), "yyyy-MM-dd'T'HH:mm:ss");
}

function expandWeekly(event: CalendarEvent, rule: string, skipped: string[]): CalendarEvent[] {
  const untilMatch = rule.match(/UNTIL=(\d{4})(\d{2})(\d{2})/);
  const until = untilMatch
    ? endOfDay(parseISO(`${untilMatch[1]}-${untilMatch[2]}-${untilMatch[3]}`))
    : addYears(new Date(), 1);
  /* INTERVAL=2 is "every 2 weeks"; COUNT=n is "ends after n times" (skipped dates still count, per the ICS spec) */
  const interval = Number(rule.match(/INTERVAL=(\d+)/)?.[1] ?? 1);
  const count = Number(rule.match(/COUNT=(\d+)/)?.[1] ?? Infinity);
  const occurrences: CalendarEvent[] = [];

  for (let n = 0; n < count; n++) {
    const week = n * interval;
    const start = shiftWeeks(event.start, week);
    if (isAfter(parseISO(start), until)) break;
    if (skipped.includes(start.slice(0, 10))) continue;
    occurrences.push({
      ...event,
      id: `${event.id}-${start.slice(0, 10)}`,
      start,
      end: event.end && shiftWeeks(event.end, week),
    });
  }
  return occurrences;
}

function getEventType(title: string, description?: string): CalendarEventType | undefined {
  const match = description?.match(DESCRIPTION_TAG) ?? title.match(TITLE_KEYWORD);
  if (!match) return undefined;

  const word = match[1].toLowerCase();
  return word.startsWith("collab") ? "collaboration" : (word as CalendarEventType);
}

/* the date (club time) of the repeat occurrence that an edited "this event only" copy replaces */
function recurrenceDate(ics: IcsEvent) {
  return ics["RECURRENCE-ID"] ? toIsoDate(ics["RECURRENCE-ID"]).iso.slice(0, 10) : undefined;
}

/*
 * Editing or cancelling one occurrence of a repeating event ("this event only") makes Google export
 * that occurrence as its own VEVENT with the same UID plus a RECURRENCE-ID. `edited` maps each UID
 * to those dates, so the repeat skips them and only the edited copy shows (or nothing, if cancelled).
 */
function toCalendarEvents(ics: IcsEvent, edited: Map<string, string[]>): CalendarEvent[] {
  if (!ics.DTSTART || !ics.SUMMARY || ics.STATUS?.value === "CANCELLED") return [];

  const start = toIsoDate(ics.DTSTART);
  const title = unescapeText(ics.SUMMARY.value);
  const replaces = recurrenceDate(ics);
  const uid = ics.UID?.value;
  const event: CalendarEvent = {
    id: uid ? (replaces ? `${uid}-${replaces}` : uid) : `${ics.SUMMARY.value}-${start.iso}`,
    title,
    start: start.iso,
    end: !start.allDay && ics.DTEND ? toIsoDate(ics.DTEND).iso : undefined,
    allDay: start.allDay,
    location: ics.LOCATION ? unescapeText(ics.LOCATION.value) || undefined : undefined,
    eventType: getEventType(title, ics.DESCRIPTION?.value),
    rsvpOnly: RSVP_TAG.test(ics.DESCRIPTION?.value ?? ""),
  };

  const rule = ics.RRULE?.value;
  if (rule?.includes("FREQ=WEEKLY")) {
    const skipped = ics.EXDATE
      ? ics.EXDATE.value.split(",").map((value) => toIsoDate({ params: "", value }).iso.slice(0, 10))
      : [];
    return expandWeekly(event, rule, [...skipped, ...((uid && edited.get(uid)) || [])]);
  }
  return [event];
}

export async function getCalendarEvents(): Promise<CalendarEvent[]> {
  const calendarId = process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_ID;
  if (!calendarId) return [];

  try {
    const response = await fetch(`${FEED_URL}/${encodeURIComponent(calendarId)}/public/basic.ics`, {
      next: { revalidate: REFRESH_SECONDS },
    });
    if (!response.ok) throw new Error(`Google Calendar feed returned ${response.status}`);

    const text = await response.text();
    if (!text.includes("BEGIN:VCALENDAR")) throw new Error("Google Calendar feed was not a calendar");

    const icsEvents = parseIcsEvents(text);
    // Collected from every VEVENT, cancelled ones included, before anything is expanded.
    const edited = new Map<string, string[]>();
    for (const ics of icsEvents) {
      const date = recurrenceDate(ics);
      const uid = ics.UID?.value;
      if (date && uid) edited.set(uid, [...(edited.get(uid) ?? []), date]);
    }
    return icsEvents.flatMap((ics) => toCalendarEvents(ics, edited));
  } catch (error) {
    if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) return [];
    throw error;
  }
}