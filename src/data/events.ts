import type { EventItem, EventTag, UpcomingEventsProps } from "@/app/components/UpcomingEvents/UpcomingEvents";
import { formatEventTime } from "@/app/components/Calendar/calendarGrid";
import { CALENDAR_LABELS, type CalendarEventType } from "@/data/calendar";
import { getCalendarEvents, getClubToday } from "@/data/googleCalendar";

export const UPCOMING_EVENTS: Omit<UpcomingEventsProps, "events"> = {
  heading: "Coming up at ACM",
  calendar: { label: "Calendar", href: "/calendar" },
  emptyMessage: "No upcoming events right now. Check the calendar or our Discord for updates.",
};

const TAGS: Record<CalendarEventType, EventTag> = {
  workshop: "Workshop",
  social: "Social",
  collaboration: "Collaboration",
};

/**
 * Returns upcoming events from the Google Calendar, soonest first (the component shows the first three).
 * Dates and times are in club time, so they're right no matter where the server runs.
 */
export async function getEvents(): Promise<EventItem[]> {
  // Temporary homepage preview. Production continues to use Google Calendar.
  if (process.env.NODE_ENV === "development") {
    return ["2027-01-15", "2027-01-22", "2027-01-29"].map((date) => ({
      id: `fishbowl-friday-${date}`,
      date,
      title: "Fishbowl Friday",
      time: "1–3 PM",
      place: "Fishbowl",
      tag: "Social",
      tagHref: "/calendar",
    }));
  }

  const today = getClubToday();
  const events = await getCalendarEvents();

  return events
    .filter((event) => event.start.slice(0, 10) >= today)
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((event) => ({
      id: event.id,
      date: event.start.slice(0, 10),
      title: event.title,
      time: formatEventTime(event, CALENDAR_LABELS.allDay),
      place: event.location,
      tag: event.rsvpOnly ? "RSVP only" : event.eventType && TAGS[event.eventType],
      tagHref: "/calendar",
    }));
}
