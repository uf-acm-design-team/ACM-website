import { format, isSameMonth } from "date-fns";
import type { CalendarEvent, CalendarLabels } from "@/data/calendar";
import { getMonthDays, getWeekdayNames, toDateKey } from "./calendarGrid";

type CalendarMiniMonthProps = {
  month: Date;
  eventsByDay: Map<string, CalendarEvent[]>;
  today: string | null;
  selectedKey: string;
  onSelect: (key: string) => void;
  labels: CalendarLabels;
};

/* Phone month view: day numbers with a dot under days that have events. Tapping a day shows its events below. */
export default function CalendarMiniMonth({
  month,
  eventsByDay,
  today,
  selectedKey,
  onSelect,
  labels,
}: CalendarMiniMonthProps) {
  return (
    <div className="flex flex-col gap-1">
      <div aria-hidden="true" className="grid grid-cols-7 text-center text-xs font-medium text-muted">
        {getWeekdayNames().map((name) => (
          <p key={name} className="py-2">
            {name.slice(0, 1)}
          </p>
        ))}
      </div>

      <ol role="list" className="grid grid-cols-7">
        {getMonthDays(month).map((day) => {
          const key = toDateKey(day);
          const inMonth = isSameMonth(day, month);
          const count = inMonth ? (eventsByDay.get(key)?.length ?? 0) : 0;
          const isToday = key === today;
          const isSelected = inMonth && key === selectedKey;

          const numberStyle = isToday
            ? "bg-indigo text-surface"
            : isSelected
              ? "bg-surface-lavender text-violet"
              : !inMonth
                ? "text-muted"
                : count > 0
                  ? "text-violet"
                  : "text-navy";

          const label = [
            format(day, "EEEE, MMMM d"),
            isToday && labels.today,
            count > 0 && `${count} ${count === 1 ? labels.eventOne : labels.eventOther}`,
          ]
            .filter(Boolean)
            .join(", ");

          return (
            <li key={key}>
              <button
                type="button"
                disabled={!inMonth}
                aria-pressed={isSelected}
                aria-label={label}
                onClick={() => onSelect(key)}
                className="flex h-12 w-full cursor-pointer flex-col items-center justify-start gap-1 rounded-lg pt-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default"
              >
                <span
                  aria-hidden="true"
                  className={`flex size-8 items-center justify-center rounded-full text-[15px] font-medium ${numberStyle}`}
                >
                  {format(day, "d")}
                </span>
                <span
                  aria-hidden="true"
                  className={`size-1 rounded-full ${count > 0 ? "bg-violet" : "bg-transparent"}`}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
