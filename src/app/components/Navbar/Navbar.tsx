"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import acmFish from "./acm-fish.svg";
import "./navbar.css";
import {
  CHECK_IN_LINK,
  NAVBAR_LABELS,
  NAVBAR_LINKS,
  SITE_BRAND,
  type SiteLink,
} from "@/data/site";
import ExternalArrowIcon from "../icons/ExternalArrowIcon";

function BroadcastIcon() {
  return (
    <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 20 20" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5">
      <circle cx="10" cy="10" r="1.5" fill="currentColor" stroke="none" />
      <path d="M6.8 6.8a4.5 4.5 0 0 0 0 6.4M13.2 6.8a4.5 4.5 0 0 1 0 6.4" />
      <path d="M4.5 4.5a7.8 7.8 0 0 0 0 11M15.5 4.5a7.8 7.8 0 0 1 0 11" />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <span aria-hidden="true" className="relative block size-5">
      <span className={`absolute left-0 top-1.5 h-px w-5 bg-current transition-transform duration-200 motion-reduce:transition-none ${open ? "translate-y-1 rotate-45" : ""}`} />
      <span className={`absolute left-0 top-3.5 h-px w-5 bg-current transition-transform duration-200 motion-reduce:transition-none ${open ? "-translate-y-1 -rotate-45" : ""}`} />
    </span>
  );
}

function NavigationLink({ link, onClick }: { link: SiteLink; onClick?: () => void }) {
  return (
    <a
      href={link.href}
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-sm text-base font-medium leading-6 text-muted transition-colors duration-200 hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 motion-reduce:transition-none"
    >
      <span>{link.label}</span>
      {link.externalStyle && <ExternalArrowIcon />}
    </a>
  );
}

type NavbarContentProps = {
  brand: typeof SITE_BRAND;
  links: SiteLink[];
  checkInLink: SiteLink;
};

function NavbarContent({ brand, links, checkInLink }: NavbarContentProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Shrinking the header pulls the page up by up to 24px, so shrink and expand at
    // different scroll positions; a single threshold makes the header flicker.
    const updateScrollState = () =>
      setIsScrolled((scrolled) => (scrolled ? window.scrollY > 4 : window.scrollY > 32));
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", closeWithEscape);
    return () => window.removeEventListener("keydown", closeWithEscape);
  }, [menuOpen]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const closeMenuOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    desktopQuery.addEventListener("change", closeMenuOnDesktop);
    return () => desktopQuery.removeEventListener("change", closeMenuOnDesktop);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 isolate w-full md:border-b md:transition-[background-color,border-color,backdrop-filter] md:duration-300 md:ease-out md:motion-reduce:transition-none ${
        isScrolled
          ? "md:border-border/50 md:bg-background/70 md:backdrop-blur-2xl"
          : "md:border-transparent md:bg-transparent md:backdrop-blur-none"
      }`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-0 border-b bg-background/70 backdrop-blur-2xl transition-[height,border-color] duration-300 ease-out motion-reduce:transition-none md:hidden ${
          menuOpen
            ? "h-[180px] border-border/50"
            : isScrolled
              ? "h-[72px] border-border/50"
              : "h-0 border-transparent"
        }`}
      />
      <nav
        aria-label="Primary navigation"
        className={`relative z-10 mx-auto grid max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-5 motion-safe:animate-[navbar-enter_1100ms_cubic-bezier(0.16,1,0.3,1)_backwards] transition-[height] duration-300 ease-out motion-reduce:transition-none sm:px-8 md:static md:z-auto lg:px-20 ${
          isScrolled ? "h-[72px]" : "h-[72px] md:h-24"
        }`}
      >
        <div className="hidden h-11 w-full items-center gap-8 justify-self-start md:flex">
          {links.map((link) => <NavigationLink key={link.label} link={link} />)}
        </div>

        <a
          href={brand.href}
          aria-label={brand.accessibleLabel}
          className="group col-start-2 row-start-1 inline-flex items-center gap-2 justify-self-center rounded-sm text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 md:gap-3"
        >
          <Image
            src={acmFish}
            alt=""
            width={76}
            height={31}
            className={`h-[17px] w-auto transition-[height] duration-300 ease-out motion-reduce:transition-none motion-safe:group-hover:animate-[fish-wiggle_600ms_ease-in-out] motion-safe:group-focus-visible:animate-[fish-wiggle_600ms_ease-in-out] ${isScrolled ? "md:h-[19px]" : "md:h-[30px]"}`}
          />
          <span className={`font-display text-[27px] font-medium leading-[31px] transition-[font-size,line-height] duration-300 ease-out motion-reduce:transition-none ${isScrolled ? "md:text-[25px] md:leading-8" : "md:text-[40px] md:leading-[48px]"}`}>
            {brand.name}
          </span>
        </a>

        <a
          href={checkInLink.href}
          target="_blank"
          rel="noopener noreferrer"
          className="col-start-3 row-start-1 inline-flex items-center justify-center justify-self-end rounded-lg border border-border bg-background px-3 py-2.5 text-sm font-medium leading-[21px] text-navy transition-colors duration-200 hover:bg-surface-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 motion-reduce:transition-none md:h-11 md:w-36 md:gap-2.5 md:px-5 md:text-base md:leading-6"
        >
          <span className="md:flex-1">{checkInLink.label}</span>
          <span className="hidden md:block"><BroadcastIcon /></span>
        </a>

        <button
          ref={menuButtonRef}
          type="button"
          aria-label={menuOpen ? NAVBAR_LABELS.closeMenu : NAVBAR_LABELS.openMenu}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((current) => !current)}
          className="col-start-1 row-start-1 inline-flex size-11 items-center justify-center justify-self-start rounded-lg text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 md:hidden"
        >
          <MenuIcon open={menuOpen} />
        </button>
      </nav>

      <div
        id="mobile-navigation"
        className="absolute inset-x-0 top-full z-10 h-[108px] overflow-hidden md:hidden"
      >
        <div
          aria-hidden={!menuOpen}
          inert={!menuOpen}
          className={`mx-auto flex h-full max-w-[1440px] flex-col gap-5 px-5 py-5 transition-transform duration-300 ease-out motion-reduce:transition-none ${
            menuOpen
              ? "translate-y-0"
              : "pointer-events-none -translate-y-full"
          }`}
        >
          {links.map((link) => (
            <NavigationLink key={link.label} link={link} onClick={() => setMenuOpen(false)} />
          ))}
        </div>
      </div>
    </header>
  );
}

export default function Navbar() {
  // Hidden links stay in the data; they're skipped on desktop and in the mobile menu.
  const visibleLinks = NAVBAR_LINKS.filter((link) => !link.hidden);
  return <NavbarContent brand={SITE_BRAND} links={visibleLinks} checkInLink={CHECK_IN_LINK} />;
}
