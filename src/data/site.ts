export type SiteLink = {
  label: string;
  href: string;
  externalStyle?: boolean;
  /** Kept in the data but left out of the navbar. Remove the flag to show the link again. */
  hidden?: boolean;
};

export const SITE_BRAND = {
  name: "ACM",
  href: "/",
  accessibleLabel: "ACM home",
};

export const NAVBAR_LINKS: SiteLink[] = [
  {
    label: "Sponsors",
    href: "/sponsors",
    externalStyle: true,
    // Hidden until the sponsors page launches in spring.
    hidden: true,
  },
  {
    label: "Calendar",
    href: "/calendar",
    externalStyle: true,
  },
];

export const CHECK_IN_LINK: SiteLink = {
  label: "Check in",
  href: "https://checkin.uf-acm.org/acm/checkin",
};

export const NAVBAR_LABELS = {
  openMenu: "Open navigation menu",
  closeMenu: "Close navigation menu",
};