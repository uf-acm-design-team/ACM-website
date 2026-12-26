import { HERO, type HeroButton, type HeroContent } from "@/data/hero";
import ExternalArrowIcon from "../icons/ExternalArrowIcon";
import HeroOcean from "./HeroOcean";
import "./hero.css";

type HeroProps = {
  content?: HeroContent;
};

// Staggered text entrance: a slow, soft drop. Only runs when reduced motion is off.
// Two animations with the same timing: the drop and fade run on the compositor, so page-load
// work can't make them stutter; the blur can't, so it is kept apart (see hero.css).
const rise =
  "motion-safe:animate-[hero-drop_1400ms_cubic-bezier(0.16,1,0.3,1)_both,hero-blur_1400ms_cubic-bezier(0.16,1,0.3,1)_both] motion-safe:will-change-[transform,opacity,filter]";

// Hover: the shared hover-lift from globals.css (small lift + soft shadow, UAWR2-100).
// Focus: the same accent outline as the site's other buttons.
const baseButton =
  "hover-lift inline-flex items-center gap-4 rounded-sm font-sans text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

// Design widths from sm up; on phones the buttons stack and fill the row.
const buttonVariants: Record<HeroButton["variant"], string> = {
  primary: "h-14 w-full sm:w-[192px] justify-center sm:justify-between px-6 py-4 bg-navy text-accent-foreground",
  secondary:
    "h-14 w-full sm:w-[264px] justify-center px-6 py-4 border-[1.5px] border-border bg-surface text-navy",
};

/*
 * The wave artwork, split into its three bands so HeroOcean can move each on its
 * own rhythm (they roll past each other like water). Shapes, colours, blurs and
 * opacities are exactly public/hero/wave.svg's (which the 404 page still uses);
 * same viewBox, stretched to fill the wave box. The SVG's fine grain texture is
 * kept on the main band only: on the faint bands (15% opacity) it can't be seen,
 * and each copy costs a full-size noise render.
 */
type Stops = [offset: number, color: string][];
const SOFT: Stops = [[0, "#ADD4FB"], [0.38, "#BFC5FA"], [0.73, "#D2BBFF"], [1, "#F1BAD8"]];
const BRIGHT: Stops = [[0, "#8DC3F9"], [0.38, "#A6AEF8"], [0.73, "#C1A0FF"], [1, "#EC9FC9"]];
const MAIN: Stops = [
  [0, "#7F9AEB"], [0.15, "#8DAAF0"], [0.28, "#A6C6F9"], [0.42, "#B4BDF9"],
  [0.6, "#CCB2FC"], [0.76, "#C1A0FF"], [0.86, "#AE8FE8"], [1, "#D39ACF"],
];
type WavePath = {
  d: string;
  opacity: number;
  blur: number;
  stops: Stops;
  line: [x1: number, y1: number, x2: number, y2: number]; // gradient direction
  stroke?: boolean; // the main band is also stroked 140 wide, round joins
};
type Band = { id: "back" | "left" | "main"; opacity: number; grain?: boolean; paths: WavePath[] };
const WAVE_BANDS: Band[] = [
  {
    id: "back",
    opacity: 0.15,
    paths: [
      { opacity: 0.24, blur: 26, stops: SOFT, line: [1842.14, 445.597, 139.624, 601.81], d: "M1847.100 527.732C1535.570 -65.436 1256.260 149.455 985.288 673.654C761.859 1042.710 414.077 309.582 130.543 532.787L133.492 564.923C417.025 341.718 764.808 1074.845 988.236 705.789C1259.210 181.590 1538.520 -33.300 1850.050 559.867L1847.100 527.732Z" },
      { opacity: 0.94, blur: 25, stops: BRIGHT, line: [1850.21, 533.554, 147.695, 689.766], d: "M1846.920 525.304C1535.680 -62.840 1256.280 150.506 985.073 670.646C761.482 1036.869 414.054 309.923 130.429 531.518L149.776 742.375C433.401 520.781 780.829 1247.727 1004.420 881.503C1275.630 361.363 1555.020 148.017 1866.270 736.161L1846.920 525.304Z" },
      { opacity: 0.28, blur: 48, stops: BRIGHT, line: [1846.57, 493.805, 144.049, 650.017], d: "M1839.170 441.237C1527.670 -151.454 1248.350 63.290 977.354 587.104C753.909 955.891 406.161 223.349 122.618 446.402L150.268 747.748C433.810 524.695 781.559 1257.234 1005.000 888.449C1276.000 364.636 1555.320 149.892 1866.820 742.582L1839.170 441.237Z" },
    ],
  },
  {
    id: "left",
    opacity: 0.15,
    paths: [
      { opacity: 0.24, blur: 26, stops: SOFT, line: [219.91, 298.733, 1045.22, 401.771], d: "M217.168 384.008C374.968 98.035 514.227 137.966 648.395 301.997C759.208 412.179 935.579 64.779 1076.930 107.323L1075.300 120.375C933.950 77.831 757.579 425.231 646.765 315.049C512.597 151.018 373.338 111.087 215.539 397.060L217.168 384.008Z" },
      { opacity: 0.94, blur: 25, stops: BRIGHT, line: [215.45, 334.457, 1040.76, 437.494], d: "M217.268 383.021C374.909 99.090 514.217 138.393 648.513 300.775C759.417 409.807 935.592 64.919 1076.990 106.808L1066.300 192.448C924.900 150.559 748.725 495.447 637.821 386.415C503.525 224.034 364.217 184.730 206.576 468.662L217.268 383.021Z" },
      { opacity: 0.28, blur: 48, stops: BRIGHT, line: [217.465, 318.313, 1042.77, 421.351], d: "M221.551 348.879C379.335 63.099 518.599 102.971 652.779 266.845C763.601 376.917 939.953 29.756 1081.310 72.239L1066.030 194.631C924.673 152.149 748.321 499.310 637.499 389.237C503.318 225.363 364.055 185.491 206.270 471.271L221.551 348.879Z" },
    ],
  },
  {
    id: "main",
    opacity: 1,
    grain: true,
    paths: [
      { opacity: 0.24, blur: 30, stops: SOFT, stroke: true, line: [95.9492, 456.796, 1927.95, 456.796], d: "M95.949 563.451C392.081 -36.997 703.270 147.756 1024.500 632.734C1285.490 971.449 1611.740 232.435 1927.950 424.886L1927.950 456.159C1611.740 263.708 1285.490 1002.722 1024.500 664.007C703.270 179.029 392.081 -5.724 95.949 594.725L95.949 563.451Z" },
      { opacity: 0.94, blur: 32, stops: MAIN, stroke: true, line: [95.9492, 551.296, 1927.95, 551.296], d: "M95.949 533.985C392.081 -61.361 703.270 121.823 1024.500 602.679C1285.490 938.515 1611.740 205.781 1927.950 396.597L1927.950 673.724C1611.740 482.908 1285.490 1215.644 1024.500 879.806C703.270 398.950 392.081 215.766 95.949 811.112L95.949 533.985Z" },
      { opacity: 0.28, blur: 60, stops: BRIGHT, stroke: true, line: [96, 564.196, 1928, 564.196], d: "M96.000 497.960C392.132 -48.088 703.321 119.926 1024.550 560.964C1285.550 868.991 1611.790 196.932 1928.000 371.948L1928.000 726.846C1611.790 551.830 1285.550 1223.886 1024.550 915.862C703.321 474.824 392.132 306.810 96.000 852.858L96.000 497.960Z" },
    ],
  },
];
// Filter region from wave.svg (user space), so blurs aren't clipped.
const REGION = { x: -400, y: -400, width: 2824, height: 1791, filterUnits: "userSpaceOnUse" } as const;

function WaveBandLayer({ band }: { band: Band }) {
  const id = (s: string) => `hero-wave-${band.id}-${s}`;
  const paths = (
    <g opacity={band.opacity}>
      {band.paths.map((p, i) => (
        <g key={i} opacity={p.opacity} filter={`url(#${id(`blur${i}`)})`}>
          <path
            d={p.d}
            fill={`url(#${id(`paint${i}`)})`}
            {...(p.stroke && { stroke: `url(#${id(`paint${i}`)})`, strokeWidth: 140, strokeLinejoin: "round" as const })}
          />
        </g>
      ))}
    </g>
  );
  return (
    // Each band fills the wave box; HeroOcean moves it ([data-wave-band]) and
    // eases it in on load ([data-wave-art]: a plain element, not the <svg>, so
    // that animation also runs on the compositor).
    <div data-wave-band={band.id} className="absolute inset-0">
      <div data-wave-art className="absolute inset-0">
      <svg viewBox="-300 -300 2624 1591" preserveAspectRatio="none" fill="none" className="absolute inset-0 h-full w-full">
        <defs>
          {band.grain && (
            <filter id={id("grain")} {...REGION} colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.999 0.999" numOctaves={3} seed={3834} />
              <feDisplacementMap in="SourceGraphic" scale={5} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          )}
          {band.paths.map((p, i) => (
            <filter key={i} id={id(`blur${i}`)} {...REGION} colorInterpolationFilters="sRGB">
              <feGaussianBlur stdDeviation={p.blur} />
            </filter>
          ))}
          {band.paths.map((p, i) => (
            <linearGradient key={i} id={id(`paint${i}`)} x1={p.line[0]} y1={p.line[1]} x2={p.line[2]} y2={p.line[3]} gradientUnits="userSpaceOnUse">
              {p.stops.map(([offset, color]) => (
                <stop key={offset} offset={offset} stopColor={color} />
              ))}
            </linearGradient>
          ))}
        </defs>
        {band.grain ? (
          <g filter={`url(#${id("grain")})`}>
            {/* Unpainted, but needed: it makes the group as big as the filter region.
                Otherwise Chrome crops the grain to the unblurred shape and the blur's
                soft tail ends in a hard line. */}
            <rect x={REGION.x} y={REGION.y} width={REGION.width} height={REGION.height} fill="none" />
            {paths}
          </g>
        ) : (
          paths
        )}
      </svg>
      </div>
    </div>
  );
}

export default function Hero({ content = HERO }: HeroProps) {
  const { titleLines, tagline, buttons } = content;

  return (
    <section className="relative isolate flex min-h-[125vh] flex-col items-center justify-start overflow-hidden px-4 pt-16 sm:pt-[22vh] text-center">
      <div
        aria-hidden="true"
        data-hero-wave
        className="pointer-events-none absolute top-0 left-1/2 -z-10 h-full aspect-[2624/1591] min-w-[168%] -translate-x-1/2"
      >
        {WAVE_BANDS.map((band) => (
          <WaveBandLayer key={band.id} band={band} />
        ))}
      </div>
      <HeroOcean />

      <h1 className="relative z-10 font-display text-[48px] leading-[46px] sm:text-[68px] sm:leading-[64px] md:text-[90px] md:leading-[82px] font-medium tracking-[-0.03em] text-center text-navy">
        {titleLines.map((line, i) => (
          <span
            key={line}
            className={`block ${rise}`}
            style={{ animationDelay: `${150 + i * 180}ms` }}
          >
            {line}
          </span>
        ))}
      </h1>

      <p
        data-hero-obstacle
        className={`relative z-10 mt-3 max-w-3xl text-balance font-sans text-[20px] leading-[28px] md:text-[28px] md:leading-[38px] font-medium tracking-normal text-center text-navy ${rise} [animation-delay:550ms]`}
      >
        {tagline.before}
        <strong className="font-semibold">{tagline.highlight}</strong>
        {tagline.after}
      </p>

      <div
        className={`relative z-10 mt-6 flex w-full max-w-[320px] flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center ${rise} [animation-delay:750ms]`}
      >
        {buttons.map((button) => (
          <a
            key={button.label}
            href={button.href}
            target="_blank"
            rel="noopener noreferrer"
            data-hero-obstacle
            className={`${baseButton} ${buttonVariants[button.variant]}`}
          >
            {button.label}
            <ExternalArrowIcon />
          </a>
        ))}
      </div>
    </section>
  );
}
