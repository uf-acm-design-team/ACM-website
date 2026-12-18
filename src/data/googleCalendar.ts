import {
  addDays,
  addMilliseconds,
  addMonths,
  addWeeks,
  addYears,
  differenceInMilliseconds,
  format,
  getDate,
  getDay,
  getDaysInMonth,
  getMonth,
  getYear,
  parseISO,
  setDate,
  startOfMonth,
} from "date-fns";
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

/* caps so a huge or broken repeat rule can never freeze the page */
const MAX_OCCURRENCES = 500;
const MAX_PERIODS = 1000;

const FREQUENCIES = ["DAILY", "WEEKLY", "MONTHLY", "YEARLY"] as const;
const DAY_CODES = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"]; // same order as date-fns getDay(): Sunday is 0
const KNOWN_PARTS = ["FREQ", "INTERVAL", "COUNT", "UNTIL", "BYDAY", "BYMONTHDAY", "WKST"];

type RepeatRule = {
  frequency: (typeof FREQUENCIES)[number];
  interval: number; // "every N periods", never below 1
  count: number; // total occurrences, Infinity when the rule has no COUNT
  until: string; // last allowed start in club time, like 2027-01-19T23:59:59
  byDay: string[]; // like ["TU", "TH"], or ["2TU"] / ["-1FR"] for "2nd Tuesday" / "last Friday"
  byMonthDay: number[]; // like [15]
  weekStart: string; // WKST, "MO" unless the rule says otherwise
  unknownParts: string[]; // parts we don't understand (like BYSETPOS), which make the whole rule unsupported
};

/* UNTIL arrives as 20270119 (a date), 20270119T235959 (club time) or 20261205T045959Z (UTC); returns club time */
function untilToClubTime(value: string | undefined) {
  if (!value) return `${format(addYears(parseISO(getClubToday()), 1), "yyyy-MM-dd")}T23:59:59`;
  if (value.length === 8) return `${toIsoDate({ params: "VALUE=DATE", value }).iso}T23:59:59`;
  return toIsoDate({ params: "", value }).iso;
}

/* turns "FREQ=WEEKLY;INTERVAL=2;COUNT=3" into a RepeatRule, or undefined if there is no usable rule */
function parseRepeatRule(value: string | undefined): RepeatRule | undefined {
  if (!value) return undefined;

  const parts: Record<string, string> = {};
  for (const part of value.split(";")) {
    const [key, ...rest] = part.split("=");
    parts[key] = rest.join("=");
  }

  const frequency = FREQUENCIES.find((name) => name === parts.FREQ);
  if (!frequency) return undefined;

  const count = Number(parts.COUNT);
  return {
    frequency,
    /* INTERVAL=0 (or junk) becomes 1, otherwise a loop that steps by 0 would never end */
    interval: Math.max(1, Math.floor(Number(parts.INTERVAL)) || 1),
    count: count >= 1 ? Math.floor(count) : Infinity,
    until: untilToClubTime(parts.UNTIL),
    byDay: parts.BYDAY ? parts.BYDAY.split(",") : [],
    byMonthDay: parts.BYMONTHDAY ? parts.BYMONTHDAY.split(",").map(Number) : [],
    weekStart: DAY_CODES.includes(parts.WKST) ? parts.WKST : "MO",
    unknownParts: Object.keys(parts).filter((key) => !KNOWN_PARTS.includes(key)),
  };
}

const PLAIN_DAY = /^(SU|MO|TU|WE|TH|FR|SA)$/; // "TU"
const NTH_DAY = /^[+-]?[1-5](SU|MO|TU|WE|TH|FR|SA)$/; // "2TU" (2nd Tuesday) or "-1FR" (last Friday)

/* true only for the rule shapes we have a date generator for; anything else falls back to the first date */
function isSupported(rule: RepeatRule) {
  if (rule.unknownParts.length) return false;
  if (rule.byMonthDay.some((day) => !Number.isInteger(day) || day === 0 || Math.abs(day) > 31)) return false;

  const noDays = rule.byDay.length === 0;
  const noMonthDays = rule.byMonthDay.length === 0;
  switch (rule.frequency) {
    case "WEEKLY":
      return noMonthDays && rule.byDay.every((day) => PLAIN_DAY.test(day));
    case "MONTHLY":
      return (noDays || noMonthDays) && rule.byDay.every((day) => NTH_DAY.test(day));
    default: // DAILY and YEARLY take no BY parts
      return noDays && noMonthDays;
  }
}

/* "which dates fall in period n?" A period is one step of the repeat: a day, a week, a month or a year */
type DatesInPeriod = (rule: RepeatRule, firstStart: string, period: number) => string[];

const isoDate = (date: Date) => format(date, "yyyy-MM-dd");

/* daily: one date per period, `interval` days apart */
const dailyDates: DatesInPeriod = (rule, firstStart, period) => [
  isoDate(addDays(parseISO(firstStart), period * rule.interval)),
];

/*
 * weekly: one date, or one date per BYDAY day. A "week" starts on WKST, which decides which days
 * belong together when INTERVAL skips weeks (every 2 weeks on Sun + Tue pairs different days for WKST=SU and WKST=MO).
 */
const weeklyDates: DatesInPeriod = (rule, firstStart, period) => {
  const first = parseISO(firstStart);
  const weeksApart = period * rule.interval;
  if (rule.byDay.length === 0) return [isoDate(addWeeks(first, weeksApart))];

  const weekStartDay = DAY_CODES.indexOf(rule.weekStart);
  const weekStart = addDays(first, -((getDay(first) - weekStartDay + 7) % 7));
  return rule.byDay.map((code) =>
    isoDate(addDays(weekStart, ((DAY_CODES.indexOf(code) - weekStartDay + 7) % 7) + weeksApart * 7)),
  );
};

/* the day of the month for a code like "2TU" (2nd Tuesday) or "-1FR" (last Friday); out of range if the month has none */
function nthWeekdayOfMonth(month: Date, code: string) {
  const weekday = DAY_CODES.indexOf(code.slice(-2));
  const n = Number(code.slice(0, -2));
  const daysInMonth = getDaysInMonth(month);
  if (n > 0) return 1 + ((weekday - getDay(month) + 7) % 7) + (n - 1) * 7;

  const lastWeekday = getDay(setDate(month, daysInMonth));
  return daysInMonth - ((lastWeekday - weekday + 7) % 7) + (n + 1) * 7;
}

/* monthly: the BYMONTHDAY days (negative counts from the end), or the nth weekdays, or the first meeting's day; days a month lacks (the 31st) are skipped */
const monthlyDates: DatesInPeriod = (rule, firstStart, period) => {
  const first = parseISO(firstStart);
  const month = addMonths(startOfMonth(first), period * rule.interval);
  const daysInMonth = getDaysInMonth(month);
  const days = rule.byDay.length
    ? rule.byDay.map((code) => nthWeekdayOfMonth(month, code))
    : (rule.byMonthDay.length ? rule.byMonthDay : [getDate(first)]).map((day) => (day > 0 ? day : daysInMonth + day + 1));
  return days.filter((day) => day >= 1 && day <= daysInMonth).map((day) => isoDate(setDate(month, day)));
};

/* yearly: the same month and day each year; Feb 29 rolls into March in a non-leap year, so that year is skipped */
const yearlyDates: DatesInPeriod = (rule, firstStart, period) => {
  const first = parseISO(firstStart);
  const date = new Date(getYear(first) + period * rule.interval, getMonth(first), getDate(first));
  return date.getMonth() === getMonth(first) ? [isoDate(date)] : [];
};

/*
 * The shared loop. The generator only says which dates a period has; everything else lives here:
 * - COUNT counts every date from the first meeting on, skipped ones included (per the ICS spec)
 * - UNTIL and the two caps stop the loop, so even a bad rule ends
 * - each date is joined with the first meeting's time of day, so a daylight saving change never moves it
 * - the end time keeps the first meeting's length
 */
function expandRecurrence(
  event: CalendarEvent,
  rule: RepeatRule,
  skipped: string[],
  datesInPeriod: DatesInPeriod,
): CalendarEvent[] {
  const time = event.allDay ? "00:00:00" : event.start.slice(11);
  const length = event.end ? differenceInMilliseconds(parseISO(event.end), parseISO(event.start)) : undefined;
  const occurrences: CalendarEvent[] = [];
  let counted = 0;

  for (let period = 0; period < MAX_PERIODS; period++) {
    for (const date of datesInPeriod(rule, event.start, period).sort()) {
      const start = `${date}T${time}`;
      if (start < event.start) continue;
      if (start > rule.until || counted >= rule.count) return occurrences;
      counted++;
      if (skipped.includes(date)) continue;

      occurrences.push({
        ...event,
        id: `${event.id}-${date}`,
        start,
        end: length === undefined ? undefined : format(addMilliseconds(parseISO(start), length), "yyyy-MM-dd'T'HH:mm:ss"),
      });
      if (occurrences.length >= MAX_OCCURRENCES) return occurrences;
    }
  }
  return occurrences;
}

/* the repeat types we can expand, each with its own "which dates are in period n?" function */
const DATE_GENERATORS: Record<RepeatRule["frequency"], DatesInPeriod> = {
  DAILY: dailyDates,
  WEEKLY: weeklyDates,
  MONTHLY: monthlyDates,
  YEARLY: yearlyDates,
};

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

  const rule = parseRepeatRule(ics.RRULE?.value);
  if (rule && isSupported(rule)) {
    const skipped = ics.EXDATE
      ? ics.EXDATE.value.split(",").map((value) => toIsoDate({ params: "", value }).iso.slice(0, 10))
      : [];
    return expandRecurrence(event, rule, [...skipped, ...((uid && edited.get(uid)) || [])], DATE_GENERATORS[rule.frequency]);
  }
  /* a repeat we can't expand still shows its first date, and the warning says which rule to look at */
  if (ics.RRULE) console.warn(`Calendar: can't expand the repeat rule "${ics.RRULE.value}" on "${title}", showing its first date only`);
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