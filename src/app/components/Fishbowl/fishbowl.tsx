import Image, { type StaticImageData } from "next/image";
import { DM_Sans, Space_Grotesk } from "next/font/google";

const headingFont = Space_Grotesk({ subsets: ["latin"], weight: "500" });
const bodyFont = DM_Sans({ subsets: ["latin"], weight: "400" });

export type FishbowlCard = {
  title: string;
  caption: string;
  image: string | StaticImageData;
  /** Describe the actual photograph, rather than repeating the title. */
  alt: string;
};

export type FishbowlProps = {
  heading: string;
  intro: string;
  /** Order: Fishbowl Fridays (wide), Club Projects, Club Life. */
  cards: readonly [FishbowlCard, FishbowlCard, FishbowlCard];
};

/**
 * Figma desktop: 1440px frame, 1312px content, 592/336/336px cards.
 * Colors come from the shared tokens in globals.css.
 * The surrounding About section owns the page's atmospheric background.
 */
export default function Fishbowl({ heading, intro, cards }: FishbowlProps) {
  return (
    <section
      className={`${bodyFont.className} mx-auto w-full max-w-360 px-6 pt-14 pb-16 md:px-10 lg:px-16 lg:pt-24 lg:pb-24`}
    >
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-x-10">
        <h2
          className={`${headingFont.className} text-3xl leading-[1.12] font-medium tracking-[-0.02em] text-navy lg:text-[52px]`}
        >
          {heading}
        </h2>
        <p className="text-base leading-[1.45] text-muted lg:text-[19px]">
          {intro}
        </p>
      </div>

      <div className="mt-12 grid gap-10 md:grid-cols-2 lg:mt-20 lg:gap-6 lg:grid-cols-[minmax(0,37fr)_minmax(0,21fr)_minmax(0,21fr)]">
        {cards.map((card, index) => (
          <article
            key={card.title}
            className={`flex min-w-0 flex-col gap-4 ${index === 0 ? "md:col-span-2 lg:col-span-1" : ""}`}
          >
            <div className="relative h-64 w-full overflow-hidden rounded-xl border border-border bg-surface-tint md:h-80 lg:h-90">
              <Image
                src={card.image}
                alt={card.alt}
                fill
                sizes={
                  index === 0
                    ? "(min-width: 1440px) 592px, (min-width: 1024px) calc((100vw - 176px) * 37 / 79), (min-width: 768px) calc(100vw - 80px), calc(100vw - 48px)"
                    : "(min-width: 1440px) 336px, (min-width: 1024px) calc((100vw - 176px) * 21 / 79), (min-width: 768px) calc((100vw - 104px) / 2), calc(100vw - 48px)"
                }
                className="object-cover"
              />
            </div>
            <div className="flex flex-col gap-1">
              <h3
                className={`${headingFont.className} text-2xl leading-[1.45] font-medium tracking-[-0.01em] text-navy`}
              >
                {card.title}
              </h3>
              <p className="text-base leading-6 text-muted">
                {card.caption}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
