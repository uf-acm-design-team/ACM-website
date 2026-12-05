import { addWeeks, addYears, endOfDay, format, isAfter, parseISO } from "date-fns";
import type { CalendarEvent, CalendarEventType } from "@/data/calendar";

const FEED_URL = "https://calendar.google.com/calendar/ical";
const REFRESH_SECONDS = 3600;

/* put "#workshop" or "#social" anywhere in the event desc to override auto parsed tags  */
const DESCRIPTION_TAG = /#(workshop|social)\b/i;
const TITLE_KEYWORD = /\b(workshop|social)\b/i;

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
  return { iso: `${date}T${time}${value.endsWith("Z") ? "Z" : ""}`, allDay: false };
}

function shiftWeeks(iso: string, weeks: number) {
  const shifted = addWeeks(parseISO(iso), weeks);
  return iso.endsWith("Z") ? shifted.toISOString() : format(shifted, "yyyy-MM-dd'T'HH:mm:ss");
}

function expandWeekly(event: CalendarEvent, rule: string, skipped: string[]): CalendarEvent[] {
  const untilMatch = rule.match(/UNTIL=(\d{4})(\d{2})(\d{2})/);
  const until = untilMatch
    ? endOfDay(parseISO(`${untilMatch[1]}-${untilMatch[2]}-${untilMatch[3]}`))
    : addYears(new Date(), 1);
  const occurrences: CalendarEvent[] = [];

  for (let week = 0; ; week++) {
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
  return match ? (match[1].toLowerCase() as CalendarEventType) : undefined;
}

function toCalendarEvents(ics: IcsEvent): CalendarEvent[] {
  if (!ics.DTSTART || !ics.SUMMARY || ics.STATUS?.value === "CANCELLED") return [];

  const start = toIsoDate(ics.DTSTART);
  const title = unescapeText(ics.SUMMARY.value);
  const event: CalendarEvent = {
    id: ics.UID?.value ?? `${ics.SUMMARY.value}-${start.iso}`,
    title,
    start: start.iso,
    end: !start.allDay && ics.DTEND ? toIsoDate(ics.DTEND).iso : undefined,
    allDay: start.allDay,
    location: ics.LOCATION ? unescapeText(ics.LOCATION.value) || undefined : undefined,
    eventType: getEventType(title, ics.DESCRIPTION?.value),
  };

  const rule = ics.RRULE?.value;
  if (rule?.includes("FREQ=WEEKLY")) {
    const skipped = ics.EXDATE
      ? ics.EXDATE.value.split(",").map((value) => toIsoDate({ params: "", value }).iso.slice(0, 10))
      : [];
    return expandWeekly(event, rule, skipped);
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
    if (!response.ok) return [];
    return parseIcsEvents(await response.text()).flatMap(toCalendarEvents);
  } catch {
    return [];
  }
}