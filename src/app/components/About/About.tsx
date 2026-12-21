import Image from "next/image";
import type { AboutContent, AboutLabelId } from "@/data/about";
import AboutFish from "./AboutFish";
// Exported from Figma ("Fishbowl / Dimensional, matte shading", Consolidated Final / Light).
// It is a design asset, so its illustration colors live in the file rather than as tokens.
import fishbowl from "./fishbowl.svg";

/*
 * Desktop (xl+) values come from the Figma frame "ACM — Consolidated Final / Light":
 * a 1148×400 row = left column 320 · gap 48 · bowl 412×400 · gap 48 · right column 320.
 * Columns are vertically centered with 48px between labels → titles at y 78 and 236.
 * The row is fixed-size at xl (1280 − 2×64 = 1152 ≥ 1148), so positions are exact px.
 */
const LABEL_POSITION: Record<AboutLabelId, string> = {
  guide: "xl:left-0 xl:top-[78px]",
  prepare: "xl:left-0 xl:top-[236px]",
  engage: "xl:left-[828px] xl:top-[78px]",
  location: "xl:left-[828px] xl:top-[236px]",
};

// Figma sets the long "Malachowsky Hall · Room 2100" title smaller (22px) than the others (26px).
const TITLE_SIZE: Record<AboutLabelId, string> = {
  guide: "xl:text-[26px]",
  prepare: "xl:text-[26px]",
  engage: "xl:text-[26px]",
  location: "",
};

/*
 * Connectors in row coordinates (viewBox 0 0 1148 400). `start` = small dot by the label
 * (r 2.5), `end` = dot on the bowl (r 3.5). Each `end` is the nearest point on the bowl's
 * glass outline (the bowl box sits at x 368, and fishbowl.svg is cropped to that box), so the
 * dots sit on the glass. Keep them in step if the bowl artwork or its position changes.
 */
const CONNECTORS: Record<
  AboutLabelId,
  { d: string; start: [number, number]; end: [number, number] }
> = {
  guide: {
    d: "M247 201.5C287.3 194.1 327.7 194.1 368 201.5",
    start: [247, 201.5],
    end: [368, 201.5],
  },
  prepare: {
    d: "M227 335.5C213.35 388.01 346.43 374.91 411.58 322.4",
    start: [227, 335.5],
    end: [411.58, 322.4],
  },
  engage: {
    d: "M804 140C792 142 783.87 151.28 776.87 163.28",
    start: [804, 140],
    end: [776.87, 163.28],
  },
  location: {
    d: "M804 288C780 288 756.35 329.99 736.77 321.94",
    start: [804, 288],
    end: [736.77, 321.94],
  },
};

type AboutProps = {
  content: AboutContent;
};

export default function About({ content }: AboutProps) {
  const { heading, body, bowlAlt, labels } = content;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-20 px-6 pt-8 pb-12 sm:px-10 sm:pt-10 xl:px-16 xl:pt-24 xl:pb-24"
    >
      <div className="mx-auto max-w-[1312px]">
        <h2
          id="about-heading"
          className="font-display text-[40px] leading-[46px] font-medium tracking-[-2px] text-center text-navy xl:text-[52px] xl:leading-[60px] xl:tracking-[-0.02em]"
        >
          {heading}
        </h2>
        <p className="mx-auto mt-8 font-sans text-base leading-6 text-center text-muted xl:mt-5 xl:max-w-[820px] xl:text-[20px] xl:leading-[30px]">
          {body}
        </p>

        {/* Bowl + labels. Stacked below xl; a fixed 1148×400 row at xl+. */}
        <div className="relative mt-10 sm:mt-9 xl:mx-auto xl:mt-16 xl:h-[400px] xl:w-[1148px]">
          <svg
            viewBox="0 0 1148 400"
            aria-hidden="true"
            focusable="false"
            className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full overflow-visible opacity-[0.48] xl:block"
          >
            {labels.map(({ id }) => {
              const c = CONNECTORS[id];
              return (
                <g key={id} className="fill-indigo stroke-indigo">
                  <path
                    d={c.d}
                    fill="none"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeDasharray="3 4"
                  />
                  <circle cx={c.start[0]} cy={c.start[1]} r="2.5" stroke="none" />
                  <circle cx={c.end[0]} cy={c.end[1]} r="3.5" stroke="none" />
                </g>
              );
            })}
          </svg>

          {/* 412×400 bowl box. fishbowl.svg is cropped to exactly this box, so the image fills it
              with no offsets. The export's two shadows sit outside the box, where an <img> would
              clip them, so they are drawn here instead: the soft glow under the bowl as an
              overflowing SVG on the same 412×400 grid (scales with the bowl), and the glass's
              drop shadow as a CSS drop-shadow. Values are from the Figma export. */}
          <div className="relative mx-auto aspect-[412/400] w-[300px] max-w-full sm:w-[344px] xl:absolute xl:top-0 xl:left-[368px] xl:w-[412px]">
            <svg
              viewBox="0 0 412 400"
              aria-hidden="true"
              focusable="false"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            >
              <defs>
                <linearGradient id="about-bowl-glow" x1="-11.9" y1="0" x2="423.875" y2="0" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#8DC3F9" stopOpacity="0" />
                  <stop offset="0.34" stopColor="#696EF7" stopOpacity="0.42" />
                  <stop offset="0.66" stopColor="#C1A0FF" stopOpacity="0.42" />
                  <stop offset="1" stopColor="#EC9FC9" stopOpacity="0" />
                </linearGradient>
                <filter
                  id="about-bowl-glow-blur"
                  x="-39.365"
                  y="309.348"
                  width="490.704"
                  height="146.479"
                  filterUnits="userSpaceOnUse"
                  colorInterpolationFilters="sRGB"
                >
                  <feGaussianBlur stdDeviation="13.7324" />
                </filter>
              </defs>
              <ellipse
                cx="205.987"
                cy="382.587"
                rx="217.887"
                ry="45.7746"
                fill="url(#about-bowl-glow)"
                opacity="0.38"
                filter="url(#about-bowl-glow-blur)"
              />
            </svg>
            <Image
              src={fishbowl}
              alt={bowlAlt}
              unoptimized
              className="absolute inset-0 h-full w-full drop-shadow-[0_6px_16px_rgba(89,87,179,0.1)]"
            />
            <AboutFish />
          </div>

          <ul className="mt-12 grid grid-cols-1 gap-y-7 sm:grid-cols-2 sm:gap-x-6 xl:mt-0 xl:block">
            {labels.map(({ id, title, description }) => (
              <li key={id} className={`mx-auto max-w-81 text-center sm:max-w-none xl:absolute xl:mx-0 xl:w-[320px] xl:text-left ${LABEL_POSITION[id]}`}>
                <h3
                  className={`font-display text-[22px] leading-[30px] font-medium text-navy xl:tracking-[-0.01em] ${TITLE_SIZE[id]}`}
                >
                  {title}
                </h3>
                <p className="mt-2 font-sans text-base leading-6 text-muted">{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
