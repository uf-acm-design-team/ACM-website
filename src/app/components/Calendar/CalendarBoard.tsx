"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { addMonths, format, parseISO, startOfMonth, isSameMonth } from "date-fns";
import type { CalendarLabels, CalendarFilter, CalendarEvent, CalendarEventType } from "@/data/calendar";
import CalendarMiniMonth from "./CalendarMiniMonth";
import CalendarToolbar from "./CalendarToolbar";
import CalendarUpcomingList from "./CalendarUpcomingList";
import DayCard from "./DayCard";
import DayDetailPanel, { PANEL_TRANSITION_NAME } from "./DayDetailPanel";
import {
  filterEvents,
  getEventsInMonth,
  getMonthDays,
  getNextEvents,
  getWeekdayNames,
  groupEventsByDay,
  toDateKey,
} from "./calendarGrid";
import { useToday } from "./useToday";

type CalendarBoardProps = {
  events: CalendarEvent[];
  filters: CalendarFilter[];
  labels: CalendarLabels;
  typeLabels: Record<CalendarEventType, string>;
  checkInHref: string;
};

const ARROW_CLASS =
  "relative flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface-tint text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent before:absolute before:-inset-2 md:size-14 md:before:hidden";

function ArrowIcon({ direction }: { direction: "previous" | "next" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`size-4 md:size-8 ${direction === "next" ? "rotate-180" : ""}`}
    >
      <path d="M19 12H5M12 5l-7 7 7 7" />
    </svg>
  );
}

export default function CalendarBoard({ events, filters, labels, typeLabels, checkInHref }: CalendarBoardProps) {
  const today = useToday();
  const [monthOffset, setMonthOffset] = useState(0);
  const [activeFilter, setActiveFilter] = useState<CalendarFilter["id"]>("all");
  const [query, setQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  const visibleMonth = today ? startOfMonth(addMonths(parseISO(today), monthOffset)) : null;
  /* Upcoming only makes sense from today on, so past months hide it and fall back to All.
     activeFilter keeps "upcoming", so stepping forward again brings the tab back. */
  const isPastMonth = monthOffset < 0;
  const shownFilters = isPastMonth ? filters.filter((filter) => filter.id !== "upcoming") : filters;
  const currentFilter = isPastMonth && activeFilter === "upcoming" ? "all" : activeFilter;

  const visibleEvents = filterEvents(events, currentFilter, query, today);
  const eventsByDay = groupEventsByDay(visibleEvents);
  const monthEvents = visibleMonth ? getEventsInMonth(visibleEvents, visibleMonth) : [];

  /* Phone month view: the picked day if it's in this month, else today, else the first day with events, else the 1st. */
  const inVisibleMonth = (key: string | null) => !!key && !!visibleMonth && isSameMonth(parseISO(key), visibleMonth);
  const phoneDayKey = visibleMonth
    ? inVisibleMonth(pickedKey)
      ? pickedKey!
      : inVisibleMonth(today)
        ? today!
        : monthEvents[0]
          ? toDateKey(parseISO(monthEvents[0].start))
          : toDateKey(visibleMonth)
    : null;

  /* Opening and closing run inside a View Transition, so the day card and the panel morph into each other.
     Browsers without it, or visitors who prefer reduced motion, just get an instant swap. */
  function canMorph() {
    return (
      typeof document.startViewTransition === "function" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function openDay(key: string, opener: HTMLButtonElement) {
    openerRef.current = opener;
    const card = opener.closest("li");

    if (!card || !canMorph()) {
      setSelectedKey(key);
      return;
    }

    card.style.setProperty("view-transition-name", PANEL_TRANSITION_NAME);
    document.startViewTransition(() => {
      card.style.removeProperty("view-transition-name");
      flushSync(() => setSelectedKey(key));
    });
  }

  function closeDay() {
    const opener = openerRef.current;
    const card = opener?.closest("li") ?? null;

    if (!opener || !card || !canMorph()) {
      flushSync(() => setSelectedKey(null));
      opener?.focus({ preventScroll: true });
      return;
    }

    const transition = document.startViewTransition(() => {
      flushSync(() => setSelectedKey(null));
      card.style.setProperty("view-transition-name", PANEL_TRANSITION_NAME);
      opener.focus({ preventScroll: true });
    });
    transition.finished.finally(() => card.style.removeProperty("view-transition-name"));
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex items-center gap-4 md:justify-center md:gap-10">
        <button
          type="button"
          aria-label={labels.previousMonth}
          onClick={() => setMonthOffset((offset) => offset - 1)}
          className={ARROW_CLASS}
        >
          <ArrowIcon direction="previous" />
        </button>

        <h2 aria-live="polite" className="order-first mr-auto min-w-0 text-[26px] md:order-none md:mr-0 md:w-60 md:text-center md:text-3xl">
          {visibleMonth ? format(visibleMonth, "MMMM yyyy") : ""}
        </h2>

        <button
          type="button"
          aria-label={labels.nextMonth}
          onClick={() => setMonthOffset((offset) => offset + 1)}
          className={ARROW_CLASS}
        >
          <ArrowIcon direction="next" />
        </button>
      </div>

      <CalendarToolbar
        filters={shownFilters}
        activeFilter={currentFilter}
        onFilterChange={setActiveFilter}
        query={query}
        onQueryChange={setQuery}
        labels={labels}
      />

      <p aria-live="polite" className="sr-only">
        {visibleMonth &&
          `${monthEvents.length} ${monthEvents.length === 1 ? labels.eventCountOne : labels.eventCountOther}`}
      </p>

      <div className="md:-mx-5 md:rounded-2xl md:border md:border-border md:bg-background md:p-5 md:pt-3 md:shadow-lg md:shadow-navy/10 lg:-mx-8 lg:p-8 lg:pt-3">
        {currentFilter === "upcoming" ? (
          visibleMonth &&
          today && (
            <CalendarUpcomingList
              events={getNextEvents(monthEvents)}
              today={today}
              checkInHref={checkInHref}
              labels={labels}
              typeLabels={typeLabels}
            />
          )
        ) : (
          <>
            {visibleMonth && today && phoneDayKey && (
              <div className="flex flex-col gap-6 md:hidden">
                <CalendarMiniMonth
                  month={visibleMonth}
                  eventsByDay={eventsByDay}
                  today={today}
                  selectedKey={phoneDayKey}
                  onSelect={setPickedKey}
                  labels={labels}
                />
                <CalendarUpcomingList
                  events={eventsByDay.get(phoneDayKey) ?? []}
                  today={today}
                  checkInHref={checkInHref}
                  labels={labels}
                  typeLabels={typeLabels}
                  caption={`${format(parseISO(phoneDayKey), "EEEE, MMMM d")}${phoneDayKey === today ? ` · ${labels.today}` : ""}`}
                  showPlaceholders={false}
                  emptyDay={parseISO(phoneDayKey)}
                />
              </div>
            )}

            <div className="hidden flex-col gap-2 md:flex">
              <div
                aria-hidden="true"
                className="grid h-11 grid-cols-7 items-center gap-1.5 text-center text-base font-medium text-muted xl:gap-2"
              >
                {getWeekdayNames().map((name) => (
                  <p key={name}>
                    <span className="xl:hidden">{name.slice(0, 3)}</span>
                    <span className="hidden xl:inline">{name}</span>
                  </p>
                ))}
              </div>

              {/* Today's date is only known in the browser, so the server HTML has no month yet.
                  Reserve the space with five rows of empty cards (the usual month) so the grid
                  doesn't push the page down when it appears (Lighthouse layout shift). */}
              {!visibleMonth && (
                <div aria-hidden="true" className="grid grid-cols-7 gap-1.5 xl:gap-2">
                  {Array.from({ length: 35 }, (_, index) => (
                    <div key={index} className="h-32 rounded-xl border border-border bg-surface xl:h-36" />
                  ))}
                </div>
              )}

              {visibleMonth && (
                <ol role="list" className="grid grid-cols-7 gap-1.5 xl:gap-2">
                  {getMonthDays(visibleMonth).map((day) => {
                    const key = toDateKey(day);
                    const dayEvents = eventsByDay.get(key) ?? [];
                    const inMonth = isSameMonth(day, visibleMonth);

                    return (
                      <DayCard
                        key={key}
                        day={day}
                        events={inMonth ? dayEvents : []}
                        inMonth={inMonth}
                        isToday={key === today}
                        labels={labels}
                        typeLabels={typeLabels}
                        onOpen={openDay}
                      />
                    );
                  })}
                </ol>
              )}
            </div>
          </>
        )}
      </div>

      {selectedKey && (
        <DayDetailPanel
          day={parseISO(selectedKey)}
          events={eventsByDay.get(selectedKey) ?? []}
          labels={labels}
          typeLabels={typeLabels}
          onClose={closeDay}
        />
      )}
    </section>
  );
}
