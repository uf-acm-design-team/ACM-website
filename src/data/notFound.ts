import type { SiteLink } from "@/data/site";

export type NotFoundContent = {
  /** Browser tab title. */
  title: string;
  heading: string;
  body: string;
  primaryLink: SiteLink;
  secondaryLink: SiteLink;
};

export const NOT_FOUND: NotFoundContent = {
  title: "Page not found | UF ACM",
  heading: "Looks like you've swam too far...",
  body: "We couldn't find the page you were looking for.",
  primaryLink: { label: "Back to home", href: "/" },
  secondaryLink: { label: "See the calendar", href: "/calendar" },
};
