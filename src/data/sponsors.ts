import type { SponsorsProps } from "@/app/components/Sponsors/Sponsors";
import { DISCORD_URL } from "@/data/content";

// Placeholder for /sponsors until the full page launches in spring.
export const SPONSORS_PAGE = {
  eyebrow: "Sponsors",
  heading: "Sponsors Page Coming Soon",
  body: "We're putting together sponsorship details for the spring. Interested in supporting UF ACM in the meantime? Reach out to the officer board and we'll get back to you.",
  contact: {
    label: "Message us on Discord",
    href: DISCORD_URL,
  },
};

export const SPONSORS_SECTION: SponsorsProps = {
  heading: "Sponsors",
  description: "Supporting the next wave of builders.",
  action: {
    label: "Become a Sponsor",
    href: "/sponsors",
  },
  carousel: { speedPixelsPerSecond: 65 },
  logos: [
    { name: "Accenture", linkLabel: "Visit Accenture (opens in a new tab)", href: "https://www.accenture.com/", src: "/sponsors/accenture.svg", alt: "Accenture", width: 284, height: 75, alignmentOffsetYPercent: -26 },
    { name: "Bloomberg", linkLabel: "Visit Bloomberg (opens in a new tab)", href: "https://www.bloomberg.com/company/", src: "/sponsors/bloomberg.svg", alt: "Bloomberg", width: 284, height: 52.5869, alignmentOffsetYPercent: 10 },
    { name: "Datadog", linkLabel: "Visit Datadog (opens in a new tab)", href: "https://www.datadoghq.com/", src: "/sponsors/datadog.svg", alt: "Datadog", width: 119.458, height: 120.436 },
    { name: "Roblox", linkLabel: "Visit Roblox (opens in a new tab)", href: "https://www.roblox.com/", src: "/sponsors/roblox.svg", alt: "Roblox", width: 284, height: 49 },
    { name: "Amazon", linkLabel: "Visit Amazon (opens in a new tab)", href: "https://www.amazon.com/", src: "/sponsors/amazon.svg", alt: "Amazon", width: 603, height: 182, alignmentOffsetYPercent: 21 },
    { name: "Anthropic", linkLabel: "Visit Anthropic (opens in a new tab)", href: "https://www.anthropic.com/", src: "/sponsors/anthropic.svg", alt: "Anthropic", width: 570, height: 64 },
    { name: "J.P. Morgan", linkLabel: "Visit J.P. Morgan (opens in a new tab)", href: "https://www.jpmorgan.com/", src: "/sponsors/jpmorgan.svg", alt: "J.P. Morgan", width: 280, height: 60, alignmentOffsetYPercent: 13 },
  ],
};
