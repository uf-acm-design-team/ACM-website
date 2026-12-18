import type { FishbowlProps } from "@/app/components/Fishbowl/fishbowl";

export const FISHBOWL: FishbowlProps = {
  heading: "Dive into the Fishbowl",
  intro:
    "A real room, and a community beyond it. Come for a workshop. Stay for the conversations, the games, and the people you’ll want to build with.",
  cards: [
    {
      title: "Fishbowl Fridays",
      caption: "Take a break. Spend a Friday with us.",
      image: "/images/fishbowl-fridays.jpg",
      alt: "Students crowded around a table in the Fishbowl, with a wall of blue and yellow sticky notes in the background.",
    },
    {
      title: "Club Projects",
      caption: "Build projects that make a difference.",
      image: "/images/club-projects.jpg",
      alt: "Two students sitting side by side at a table, focused on a laptop screen.",
    },
    {
      title: "Club Life",
      caption: "Learn something new.",
      image: "/images/club-life.jpg",
      alt: "Students seated in a lecture room at an ACM workshop, watching code on a projector screen while working on their laptops.",    },
  ],
};