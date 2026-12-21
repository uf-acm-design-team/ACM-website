import Link from "next/link";
import ExternalArrowIcon from "../icons/ExternalArrowIcon";

export type EventTag = "RSVP only" | "Workshop" | "Social" | "Collaboration";

export type EventItem = {
  id: string;
  /** Calendar date, YYYY-MM-DD (Eastern time). */
  date: string;
  title: string;
  /** Display text, e.g. "12:00 – 1:00 PM". */
  time: string;
  place?: string;
  tag?: EventTag;
  tagHref: string;
};

export type UpcomingEventsProps = {
  heading: string;
  calendar: { label: string; href: string };
  emptyMessage: string;
  /** Soonest first. Only the first three are shown. */
  events: readonly EventItem[];
};

// Dates are plain calendar days, so format them in UTC to avoid off-by-one-day shifts.
const dayFormat = new Intl.DateTimeFormat("en-US", { day: "numeric", timeZone: "UTC" });
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

export default function UpcomingEvents({ heading, calendar, emptyMessage, events }: UpcomingEventsProps) {
  const nextThree = events.slice(0, 3);

  return (
    <section
      aria-labelledby="upcoming-events-heading"
      className="relative mx-auto w-full max-w-360 px-6 pt-12 font-sans md:px-10 lg:px-16 lg:pt-16"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="upcoming-events-heading" className="font-sans text-base leading-6 font-medium text-muted">
          {heading}
        </h2>
        <Link
          href={calendar.href}
          className="hover-lift inline-flex items-center gap-1 text-base leading-6 font-medium text-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          {calendar.label}
          <ExternalArrowIcon />
        </Link>
      </div>

      {nextThree.length === 0 ? (
        <p className="mt-6 pb-10 text-base leading-6 text-muted">
          {emptyMessage}
        </p>
      ) : (
        <ul className="mt-6 grid gap-y-8 pb-10 md:grid-cols-3 md:gap-x-8 md:gap-y-3 md:pb-16">
          {nextThree.map((event) => {
            const date = new Date(`${event.date}T00:00:00Z`);
            const month = monthFormat.format(date);
            const day = dayFormat.format(date);

            return (
              <li
                key={event.id}
                className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 gap-y-3 border-t border-border pt-4 md:row-span-2 md:grid-rows-subgrid lg:gap-x-8"
              >
                <time dateTime={event.date} className="flex flex-col items-start">
                  <span className="text-xs leading-4 font-medium text-muted">{month}</span>
                  <span className="font-display text-4xl leading-none font-medium tracking-[-0.03em] text-navy">
                    {day}
                  </span>
                </time>
                <h3 className="font-display text-xl leading-snug font-medium wrap-anywhere text-navy lg:text-2xl">
                  {event.title}
                </h3>
                <div className="col-start-2 flex flex-col gap-4 wrap-anywhere">
                  <p className="text-sm leading-5 text-muted">
                    {month} {day}, {event.time}
                    {event.place && ` · ${event.place}`}
                  </p>
                  {event.tag && (
                    <Link
                      href={event.tagHref}
                      className="inline-flex w-fit items-center gap-1 text-sm leading-5 font-medium text-muted hover:text-navy hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                    >
                      {event.tag}
                      <ExternalArrowIcon className="size-4" />
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <div aria-hidden="true" className="h-px bg-border lg:-mx-4" />
    </section>
  );
}
