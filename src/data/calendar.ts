export type CalendarEventType = "workshop" | "social" | "collaboration";

export type CalendarEvent = {
    id: string;
    title: string;
    start: string;
    end?: string;
    allDay: boolean;
    location?: string;
    eventType?: CalendarEventType;
    rsvpOnly?: boolean; /* set by "#rsvp" in the google event description */
};

export type CalendarFilter = {
    id: "all" | "upcoming" | CalendarEventType;
    label: string;
};

export const CALENDAR_EYEBROW = "UF ACM · Calendar";
export const CALENDAR_HEADING = "Find your next dive.";
export const CALENDAR_SUBTITLE = "Workshops, build nights, and Fishbowl Fridays. There’s a place for you here.";

export const CALENDAR_FILTERS: CalendarFilter[] = [
    { id: "all", label: "All events" },
    { id: "upcoming", label: "Upcoming" },
    { id: "workshop", label: "Workshops" },
    { id: "social", label: "Socials" },
];

export const CALENDAR_TYPE_LABELS: Record<CalendarEventType, string> = {
    workshop: "Workshop",
    social: "Social",
    collaboration: "Collab",
};

export const CALENDAR_LABELS = {
    previousMonth: "Previous month",
    nextMonth: "Next month",
    search: "Search events",
    allDay: "All day",
    moreEvents: "more",
    filters: "Filter events",
    upcomingCaption: "Today onward",
    moreSoon: "More events will appear here as they’re announced.",
    newTab: "(opens in a new tab)",
    today: "Today",
    eventCountOne: "event this month",
    eventCountOther: "events this month",
    closeDetails: "Close",
    viewDay: "Show events for",
    noEventsScheduled: "No events scheduled",
    eventOne: "event",
    eventOther: "events",
};

export type CalendarLabels = typeof CALENDAR_LABELS;

const GOOGLE_CALENDAR_ID = process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_ID;

/* href is null when the calendar ID env var is missing, so the link is hidden instead of broken */
export const GOOGLE_CALENDAR_LINK = {
    label: "Add to Google Calendar",
    href: GOOGLE_CALENDAR_ID
        ? `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(GOOGLE_CALENDAR_ID)}`
        : null,
};

export const WEEK_STARTS_ON = 0; /* date-fns starts sunday on 0 */
export const UPCOMING_COUNT = 6; /* how many events the upcoming tab shows */

