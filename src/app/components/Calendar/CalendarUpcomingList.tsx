import { format, parseISO } from "date-fns";
import { UPCOMING_COUNT, type CalendarEvent, type CalendarEventType, type CalendarLabels } from "@/data/calendar";
import { formatEventTime, toDateKey } from "./calendarGrid";
import ExternalArrowIcon from "../icons/ExternalArrowIcon";
import PinIcon from "./PinIcon";

type CalendarUpcomingListProps = {
  events: CalendarEvent[];
  today: string;
  checkInHref: string;
  labels: CalendarLabels;
  typeLabels: Record<CalendarEventType, string>;
  /* Replaces the "Today onward" line, e.g. with the day picked in the phone month view. */
  caption?: string;
  /* The Upcoming tab pads short lists with faded rows; a single day doesn't. */
  showPlaceholders?: boolean;
  /* When there are no events, show this day with a "No events scheduled" row. */
  emptyDay?: Date;
};

const PLACEHOLDER_ROWS = [
  { bar: "bg-border/45", title: "w-[300px]", meta: "w-[210px]", category: "w-[72px]" },
  { bar: "bg-border/35", title: "w-[240px]", meta: "w-[190px]", category: "w-[56px]" },
  { bar: "bg-border/25", title: "w-[330px]", meta: "w-[230px]", category: "w-[72px]" },
];

const ROW_CLASS =
  "flex items-center gap-4 border-t border-border px-4 py-3.5 md:gap-6 md:py-7 md:pr-9 md:pl-5";
const NUMBER_COLUMN = "flex w-12 shrink-0 flex-col items-center md:w-24 md:items-start lg:w-[156px]";
const NUMBER_CLASS =
  "font-display text-[28px] font-medium leading-8 tracking-[-0.03em] md:text-[64px] md:leading-[68px]";
const WEEKDAY_CLASS = "text-[11px] font-medium uppercase tracking-[0.04em] text-muted md:hidden";
const TYPE_COLUMN = "hidden shrink-0 md:block md:w-28 lg:w-40";

function DayNumber({ date, highlight }: { date: Date; highlight: boolean }) {
  return (
    <span aria-hidden="true" className={NUMBER_COLUMN}>
      <span className={`${NUMBER_CLASS} ${highlight ? "text-violet" : "text-navy"}`}>{format(date, "d")}</span>
      <span className={WEEKDAY_CLASS}>{format(date, "EEE")}</span>
    </span>
  );
}

export default function CalendarUpcomingList({
  events,
  today,
  checkInHref,
  labels,
  typeLabels,
  caption = `${labels.upcomingCaption} · ${format(parseISO(today), "EEEE, MMMM d")}`,
  showPlaceholders = true,
  emptyDay,
}: CalendarUpcomingListProps) {
  const placeholderRows = showPlaceholders
    ? PLACEHOLDER_ROWS.slice(0, Math.max(0, UPCOMING_COUNT - events.length))
    : [];

  return (
    <div className="flex flex-col border-b border-border">
      <p className="pt-2 pb-3 text-sm text-muted md:pb-4 md:text-[15px]">{caption}</p>

      <ol role="list">
        {events.map((event) => {
          const start = parseISO(event.start);
          const isToday = toDateKey(start) === today;
          const kicker = [event.eventType && typeLabels[event.eventType], isToday && labels.today]
            .filter(Boolean)
            .join(" · ");

          const content = (
            <>
              <DayNumber date={start} highlight={isToday} />
              <span className="flex min-w-0 flex-1 flex-col gap-1 md:gap-2">
                <span className="sr-only">
                  {format(start, "EEEE, MMMM d")}
                  {isToday && `, ${labels.today}`}
                </span>
                {kicker && (
                  <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-violet md:hidden">
                    {kicker}
                  </span>
                )}
                <span className="font-display text-base leading-[22px] font-medium break-words md:truncate md:text-[26px] md:leading-[1.35]">
                  {event.title}
                </span>
                <span className="flex flex-wrap items-center gap-x-1.5 text-[13px] text-muted md:text-[17px]">
                  <span className="font-medium text-violet md:font-normal md:text-muted">
                    {formatEventTime(event, labels.allDay)}
                  </span>
                  {event.location && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="flex min-w-0 items-center gap-1">
                        <span className="md:hidden">
                          <PinIcon />
                        </span>
                        <span className="min-w-0 break-words">{event.location}</span>
                      </span>
                    </>
                  )}
                </span>
              </span>
              <span className={`${TYPE_COLUMN} text-[15px] text-muted`}>
                {event.eventType ? typeLabels[event.eventType] : ""}
              </span>
              <span className="hidden size-3.5 shrink-0 md:block">
                {isToday && <ExternalArrowIcon className="size-3.5" />}
              </span>
            </>
          );

          return (
            <li key={event.id}>
              {isToday ? (
                <a
                  href={checkInHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${ROW_CLASS} rounded-xl bg-surface-lavender text-navy transition-colors hover:bg-surface-lavender/70 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none md:rounded-none`}
                >
                  {content}
                  <span className="sr-only">{labels.newTab}</span>
                </a>
              ) : (
                <div className={ROW_CLASS}>{content}</div>
              )}
            </li>
          );
        })}
      </ol>

      {events.length === 0 && emptyDay && (
        <div className={ROW_CLASS}>
          <DayNumber date={emptyDay} highlight={false} />
          <span className="text-[15px] text-muted">{labels.noEventsScheduled}</span>
        </div>
      )}

      {placeholderRows.map((row, index) => (
        <div key={index} className={ROW_CLASS}>
          <span className={`${NUMBER_COLUMN} md:py-2`} aria-hidden="true">
            <span className={`block size-10 rounded-xl md:h-[52px] md:w-[76px] ${row.bar}`} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-2.5 md:gap-3">
            {index === placeholderRows.length - 1 && (
              <span className="text-[15px] text-muted">{labels.moreSoon}</span>
            )}
            <span aria-hidden="true" className={`block h-[18px] max-w-full rounded-full ${row.bar} ${row.title}`} />
            <span aria-hidden="true" className={`block h-3 max-w-full rounded-full ${row.bar} ${row.meta}`} />
          </span>
          <span className={TYPE_COLUMN} aria-hidden="true">
            <span className={`block h-3 rounded-full ${row.bar} ${row.category}`} />
          </span>
          <span className="hidden size-3.5 shrink-0 md:block" />
        </div>
      ))}
    </div>
  );
}
