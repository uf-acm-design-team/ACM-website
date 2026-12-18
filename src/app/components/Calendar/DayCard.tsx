import { format } from "date-fns";
import type { CalendarEvent, CalendarEventType, CalendarLabels } from "@/data/calendar";
import { formatEventTime, toDateKey } from "./calendarGrid";
import PinIcon from "./PinIcon";

type DayCardProps = {
  day: Date;
  events: CalendarEvent[];
  inMonth: boolean;
  isToday: boolean;
  labels: CalendarLabels;
  typeLabels: Record<CalendarEventType, string>;
  onOpen?: (key: string, opener: HTMLButtonElement) => void;
};

export default function DayCard({ day, events, inMonth, isToday, labels, typeLabels, onOpen }: DayCardProps) {
  const [event, ...moreEvents] = events;

  const cardStyle = isToday
    ? "border-[1.5px] border-indigo bg-surface hover:shadow-indigo/20"
    : inMonth
      ? "border border-border bg-surface hover:border-indigo/50 hover:shadow-navy/10"
      : "border border-border bg-surface-tint hover:shadow-navy/5";

  const numberStyle = isToday
    ? "bg-indigo text-surface"
    : !inMonth
      ? "text-muted"
      : event
        ? "text-violet"
        : "text-navy";

  return (
    <li
      className={`relative flex h-32 min-w-0 flex-col gap-2 rounded-xl px-2 pt-2 pb-2.5 xl:h-36 xl:px-2.5 xl:pt-2.5 xl:pb-3 transition hover:shadow-lg motion-reduce:transition-none ${cardStyle}`}
    >
      <div className="flex items-center justify-between gap-1 xl:gap-2">
        <span
          aria-hidden="true"
          className={`flex size-[25px] shrink-0 items-center justify-center rounded-full text-sm font-medium ${numberStyle}`}
        >
          {format(day, "d")}
        </span>
        <span className="sr-only">
          {format(day, "EEEE, MMMM d")}
          {isToday && `, ${labels.today}`}
        </span>

        <span className="flex min-w-0 items-center gap-2">
          {moreEvents.length > 0 && (
            <span className="truncate text-[11.5px] text-muted">
              +{moreEvents.length} {labels.moreEvents}
            </span>
          )}
          {event?.eventType && (
            <span className="hidden text-[10.5px] font-medium uppercase tracking-[0.08em] text-violet xl:inline">
              {typeLabels[event.eventType]}
            </span>
          )}
        </span>
      </div>

      {event && (
        <div className="flex min-h-0 flex-1 flex-col justify-end gap-1.5 overflow-hidden xl:gap-[18px]">
          <p className="line-clamp-2 text-xs font-medium leading-4 xl:px-1.5 xl:text-[13.5px] xl:leading-[18px]">{event.title}</p>
          <div className="flex items-center justify-between gap-2 border-t border-border pt-2 text-[11.5px] leading-[14px]">
            <span className="truncate font-medium text-violet xl:shrink-0">{formatEventTime(event, labels.allDay)}</span>
            {event.location && (
              <span className="hidden min-w-0 items-center gap-1 text-muted xl:flex">
                <PinIcon />
                <span className="truncate">{event.location}</span>
              </span>
            )}
          </div>
        </div>
      )}

      {event && onOpen && (
        <button
          type="button"
          onClick={(e) => onOpen(toDateKey(day), e.currentTarget)}
          className="absolute inset-0 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span className="sr-only">
            {labels.viewDay} {format(day, "EEEE, MMMM d")}
          </span>
        </button>
      )}
    </li>
  );
}
