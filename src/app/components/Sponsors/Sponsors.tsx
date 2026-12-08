"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type SponsorLogo = {
  name: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  alignmentOffsetY?: number;
};

export type SponsorsProps = {
  heading: string;
  description: string;
  action: { label: string; href: string | null };
  logos: readonly SponsorLogo[];
  carousel: { pause: string; resume: string; select: string; speedPixelsPerSecond: number };
};

export default function Sponsors({ heading, description, action, logos, carousel }: SponsorsProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLUListElement>(null);
  const [copies, setCopies] = useState(1);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const paused = hovered !== null || focused !== null || selected !== null;
  const pausedRef = useRef(paused);

  useEffect(() => { pausedRef.current = paused; }, [paused]);

  // Repeat short lists until one complete group fills the viewport. The second
  // identical group makes the wrap seamless, regardless of the sponsor count.
  useEffect(() => {
    const viewport = viewportRef.current;
    const group = groupRef.current;
    if (!viewport || !group || logos.length < 2) return;
    const measure = () => {
      const cycleWidth = group.scrollWidth / copies;
      if (cycleWidth > 0) setCopies(Math.max(1, Math.ceil(viewport.clientWidth / cycleWidth)));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(group);
    measure();
    return () => observer.disconnect();
  }, [copies, logos.length]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const group = groupRef.current;
    if (!viewport || !group || logos.length < 2) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let lastTime = 0;
    let position = viewport.scrollLeft;
    const tick = (time: number) => {
      const elapsed = lastTime ? Math.min(time - lastTime, 50) : 0;
      lastTime = time;
      if (!pausedRef.current && !motion.matches) {
        position += elapsed * carousel.speedPixelsPerSecond / 1000;
        const width = group.scrollWidth;
        if (width > 0) position %= width;
        viewport.scrollLeft = position;
      } else {
        position = viewport.scrollLeft;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [copies, logos.length, carousel.speedPixelsPerSecond]);

  const actionClassName = "inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-border bg-background px-5 text-base leading-[1.4] font-medium text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";
  const actionContent = (
    <>
      <span className="whitespace-nowrap">{action.label}</span>
      <Image src="/sponsors/arrow-navy.svg" alt="" width={20} height={20} className="shrink-0" />
    </>
  );
  const activeName = hovered ?? focused ?? selected;

  return (
    <section id="sponsors" aria-labelledby="sponsors-heading" className="relative mx-auto w-full max-w-360 scroll-mt-24 pt-10 pb-8 font-sans">
      <div aria-hidden="true" className="absolute inset-x-6 top-0 h-px bg-border md:inset-x-10 lg:inset-x-16" />
      <div className="flex flex-wrap items-center gap-5 px-6 md:px-10 lg:px-16">
        <h2 id="sponsors-heading" className="font-sans text-base leading-6 font-medium text-muted">{heading}</h2>
        {action.href ? (
          <a href={action.href} className={`${actionClassName} hover:bg-surface-muted`}>{actionContent}</a>
        ) : (
          <button type="button" disabled className={`${actionClassName} cursor-not-allowed`}>{actionContent}</button>
        )}
        <p className="text-base leading-6 text-muted">{description}</p>
      </div>
      {logos.length > 0 && (
        <div className="relative mt-4 border-y border-border">
          <div
            ref={viewportRef}
            id="sponsor-carousel"
            className="overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            onKeyDown={(event) => {
              if (event.key === "Escape") setSelected(null);
            }}
          >
            <div className={logos.length === 1 ? "flex w-full justify-center" : "flex w-max"}>
              {(logos.length === 1 ? [0] : [0, 1]).map((groupIndex) => (
                <ul key={groupIndex} ref={groupIndex === 0 ? groupRef : undefined} aria-hidden={groupIndex === 1 ? true : undefined} className="flex shrink-0 items-center">
                  {Array.from({ length: logos.length === 1 ? 1 : copies }, (_, copy) => logos.map((logo) => {
                    const duplicate = groupIndex > 0 || copy > 0;
                    return (
                      <li key={`${copy}-${logo.name}`} aria-hidden={duplicate ? true : undefined} className={`flex h-36 shrink-0 items-center justify-center md:h-40 lg:h-44 ${logos.length > 1 ? "pr-12 md:pr-16 lg:pr-20" : ""}`}>
                        <button
                          type="button"
                          tabIndex={duplicate ? -1 : 0}
                          aria-label={`${carousel.select} ${logo.name}`}
                          aria-pressed={selected === logo.name}
                          // Hover only for a real mouse (touch emulates hover and never clears it),
                          // and focus only for keyboard focus (a click also focuses the button);
                          // otherwise the strip stays paused after a click or tap.
                          onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(logo.name); }}
                          onPointerLeave={(event) => { if (event.pointerType === "mouse") setHovered(null); }}
                          onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setFocused(logo.name); }}
                          onBlur={() => setFocused(null)}
                          onClick={() => setSelected((current) => current === logo.name ? null : logo.name)}
                          style={{ translate: `0 ${logo.alignmentOffsetY ?? 0}px` }}
                          className={`flex h-24 w-max items-center justify-center rounded-lg transition-transform duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none ${activeName === logo.name ? "scale-115" : "scale-100"}`}
                        >
                          <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} draggable={false} className="h-auto max-h-16 w-auto max-w-40 object-contain md:max-h-18 md:max-w-48 lg:max-h-20 lg:max-w-52" />
                        </button>
                      </li>
                    );
                  }))}
                </ul>
              ))}
            </div>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-linear-to-r from-background to-transparent md:w-12" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-linear-to-l from-background to-transparent md:w-12" />
        </div>
      )}
    </section>
  );
}
