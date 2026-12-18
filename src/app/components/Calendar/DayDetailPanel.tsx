"use client";

import { useEffect, useId, useRef } from "react";
import { format } from "date-fns";
import type { CalendarEvent, CalendarEventType, CalendarLabels } from "@/data/calendar";
import { formatEventTime } from "./calendarGrid";
import PinIcon from "./PinIcon";

type DayDetailPanelProps = {
  day: Date;
  events: CalendarEvent[];
  labels: CalendarLabels;
  typeLabels: Record<CalendarEventType, string>;
  onClose: () => void;
};

/* The same name goes on the clicked day card and on the panel, so the browser morphs one into the other. */
export const PANEL_TRANSITION_NAME = "day-panel";

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      className="size-5"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export default function DayDetailPanel({ day, events, labels, typeLabels, onClose }: DayDetailPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  /* showModal gives us the focus trap, Esc, an inert page behind and focus on the first control. */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none items-center justify-center bg-transparent p-0 text-navy backdrop:bg-transparent open:flex"
    >
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-navy/35 backdrop-blur-sm" />

      <div
        style={{ viewTransitionName: PANEL_TRANSITION_NAME }}
        className="relative flex max-h-[calc(100dvh-6rem)] w-[min(580px,calc(100vw-3rem))] flex-col rounded-xl border border-border bg-surface shadow-xl shadow-navy/10"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-8 pt-8 pb-5">
          <h2 id={headingId} className="text-3xl">
            {format(day, "EEEE, MMMM d")}
          </h2>
          <button
            type="button"
            aria-label={labels.closeDetails}
            onClick={onClose}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-surface-tint text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <CloseIcon />
          </button>
        </div>

        <ul role="list" className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto overscroll-contain px-8 py-8">
          {events.map((event, index) => (
            <li
              key={event.id}
              style={{ animationDelay: `${180 + index * 70}ms` }}
              className="flex animate-[day-row-in_340ms_ease-out_both] flex-col gap-2.5 motion-reduce:animate-none"
            >
              {event.eventType && (
                <span className="text-xs font-medium uppercase tracking-[0.08em] text-violet">
                  {typeLabels[event.eventType]}
                </span>
              )}
              <p className="text-2xl leading-8 font-medium break-words">{event.title}</p>
              <p className="text-base font-medium text-violet">{formatEventTime(event, labels.allDay)}</p>
              {event.location && (
                <p className="flex items-start gap-2 text-base text-muted">
                  <span className="mt-[5px]">
                    <PinIcon />
                  </span>
                  <span className="min-w-0 break-words">{event.location}</span>
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
