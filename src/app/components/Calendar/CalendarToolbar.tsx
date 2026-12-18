import type { CalendarFilter, CalendarLabels } from "@/data/calendar";

type FilterId = CalendarFilter["id"];

type CalendarToolbarProps = {
  filters: CalendarFilter[];
  activeFilter: FilterId;
  onFilterChange: (id: FilterId) => void;
  query: string;
  onQueryChange: (query: string) => void;
  labels: CalendarLabels;
};

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      className="size-4 shrink-0"
    >
      <circle cx="6.25" cy="6.25" r="4.5" />
      <path d="M10.2 10.2L14.6 14.6" />
    </svg>
  );
}

export default function CalendarToolbar({
  filters,
  activeFilter,
  onFilterChange,
  query,
  onQueryChange,
  labels,
}: CalendarToolbarProps) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-6 md:border-b md:border-border">
      <div
        role="group"
        aria-label={labels.filters}
        className="flex gap-4 overflow-x-auto border-b border-border [scrollbar-width:none] md:gap-8 md:overflow-visible md:border-b-0 lg:gap-11"
      >
        {filters.map((filter) => {
          const isActive = filter.id === activeFilter;
          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onFilterChange(filter.id)}
              className={`shrink-0 rounded-sm pt-3 pb-4 text-[15px] leading-[22px] md:pt-1.5 md:text-[17px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isActive ? "font-medium text-violet" : "text-muted hover:text-navy"
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <div className="md:pb-2.5">
        <label className="flex h-11 w-full items-center md:h-[42px] md:w-60 lg:w-[300px] gap-2.5 rounded-[10px] border border-border bg-surface px-3.5 text-muted focus-within:border-indigo focus-within:ring-1 focus-within:ring-indigo">
          <SearchIcon />
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={labels.search}
            aria-label={labels.search}
            className="w-full bg-transparent text-base text-navy md:text-[15px] outline-none placeholder:text-muted"
          />
        </label>
      </div>
    </div>
  );
}
