"use client";

import { useEffect, useId, useRef, useState } from "react";

type Option = { id: string; label: string };

type VersionDropdownProps = {
  options: Option[];
  value: string;
  onChange: (id: string) => void;
  label: string;
};

export default function VersionDropdown({ options, value, onChange, label }: VersionDropdownProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0); // the option the keyboard or mouse is on
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.id === value),
  );

  // Close when the user presses anywhere outside the dropdown.
  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [open]);

  // The open list only offers the semesters that aren't showing in the button.
  const others = options.filter((_, index) => index !== selectedIndex);

  // active is -1 until the mouse is over an option or the keyboard is used, so nothing is bold before that.
  const openList = (fromKeyboard: boolean) => {
    setActive(fromKeyboard ? 0 : -1);
    setOpen(true);
  };

  const choose = (index: number) => {
    if (!others[index]) return;
    onChange(others[index].id);
    setOpen(false);
  };

  // Enter and Space reach onClick below, so only the other keys are handled here.
  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const last = others.length - 1;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (open) setActive((index) => Math.min(index + 1, last));
        else openList(true);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (open) setActive((index) => Math.max(index - 1, 0));
        else openList(true);
        break;
      case "Home":
        if (open) {
          event.preventDefault();
          setActive(0);
        }
        break;
      case "End":
        if (open) {
          event.preventDefault();
          setActive(last);
        }
        break;
      case "Escape":
        if (open) {
          event.preventDefault();
          setOpen(false);
        }
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  const onButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    // detail is 0 when Enter or Space triggered the click: pick the highlighted option.
    if (open && event.detail === 0) choose(active);
    else if (open) setOpen(false);
    else openList(event.detail === 0);
  };

  return (
    <div ref={rootRef} className="relative">
      {/* Invisible copy of the button's content: every label stacked in one cell, then the gap and the
          chevron. It keeps the space the button takes and makes it as wide as the longest label,
          so the layout never shifts when the list opens. */}
      <div aria-hidden="true" className="invisible flex items-center gap-2.5 py-1 pr-3 pl-3.5 text-[13px] font-medium whitespace-nowrap md:py-1.5 md:text-base">
        <div className="grid">
          {options.map((option) => (
            <span key={option.id} className="col-start-1 row-start-1">
              {option.label}
            </span>
          ))}
        </div>
        <span className="size-4 shrink-0 md:size-5" />
      </div>

      {/* No box in either state: the button is plain text with a chevron, and the options unfold under it as text. */}
      <div className="absolute inset-x-0 top-0 z-20">
        <button
          type="button"
          role="combobox"
          aria-label={label}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
          onClick={onButtonClick}
          onKeyDown={onKeyDown}
          className={`hover-lift flex w-full cursor-pointer items-center gap-2.5 rounded-lg py-1 pr-3 pl-3.5 text-left text-[13px] font-medium text-navy md:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:text-base ${
            // Stay in the hover position while open, so opening and closing never moves it.
            open ? "-translate-y-0.5 drop-shadow-[0_4px_6px_rgb(11_21_51/0.16)] motion-reduce:translate-y-0 motion-reduce:drop-shadow-none" : ""
          }`}
        >
          <span className="whitespace-nowrap">{options[selectedIndex].label}</span>
          {/* Same icon and 10px gap as the "Meet the team" button; it points down when closed. */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            className={`size-4 shrink-0 transition-transform md:size-5 motion-reduce:transition-none ${open ? "" : "rotate-180"}`}
          >
            <path d="M5 12.5L10 7.5L15 12.5" stroke="currentColor" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {/* grid-rows goes from 0fr to 1fr, which animates the height without measuring it. */}
        <div
          inert={!open}
          className={`-mt-1 grid transition-[grid-template-rows] duration-200 ease-out md:-mt-1.5 motion-reduce:transition-none ${
            open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <ul id={listId} role="listbox" aria-label={label}>
              {others.map((option, index) => (
                <li
                  key={option.id}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={false}
                  onClick={() => choose(index)}
                  onMouseEnter={() => setActive(index)}
                  onMouseLeave={() => setActive(-1)}
                  className={`cursor-pointer pr-3 pl-3.5 text-[13px] whitespace-nowrap text-navy md:py-0.5 md:text-base ${
                    index === active ? "font-semibold" : "font-medium"
                  }`}
                >
                  {option.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
