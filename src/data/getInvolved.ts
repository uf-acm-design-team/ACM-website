import type { GetInvolvedProps } from "@/app/components/GetInvolved/GetInvolved";
import { DISCORD_URL } from "@/data/content";

export const GET_INVOLVED: GetInvolvedProps = {
  heading: "Get Involved",
  description:
    "Join our Discord to learn about events, meet other members, and get involved.",
  discord: {
    label: "Join Discord",
    href: DISCORD_URL,
  },
  calendar: {
    label: "View calendar",
    href: "/calendar",
  },
  photo: {
  src: "/images/get-involved.jpg",
  alt: "Students and officers at ACM GBM next to projector.",
},
  photoPlaceholderLabel: "Wide club photo",
};
