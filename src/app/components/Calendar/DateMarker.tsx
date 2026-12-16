"use client";

import { useState, type ReactNode } from "react";

/* Strokes as [start x, start y, curve x, curve y, end x, end y] in a 100 x 20 box: a wide base swipe,
   two wide passes that overlap it (overlap = darker, like going over the same spot twice) and a thin dry streak. */
const STROKES = [
  { points: [3, 13, 50, 4, 97, 11], width: 9, opacity: 0.42 },
  { points: [12, 12.4, 50, 5.4, 94, 8.6], width: 8, opacity: 0.3 },
  { points: [30, 8.8, 66, 4.8, 97, 10.4], width: 7, opacity: 0.26 },
  { points: [14, 10.8, 55, 6.4, 94, 9.6], width: 1.6, opacity: 0.45 },
];

/* Built once per open: every point drifts a little, so the swipe is never stamped the same way twice. */
function makeMarker() {
  const drift = (value: number) => value + (Math.random() * 2 - 1) * 1.9;
  const n = (value: number) => value.toFixed(2);
  const curve = ([x1, y1, cx, cy, x2, y2]: number[]) => `M${n(x1)} ${n(y1)} Q${n(cx)} ${n(cy)} ${n(x2)} ${n(y2)}`;

  const drifted = STROKES.map(({ points }) => points.map(drift));
  const [startX, startY] = drifted[0];
  drifted[3][0] = startX + 1.5; /* the thin streak starts where the base starts */
  drifted[3][1] = startY - 0.8;

  return {
    seed: Math.floor(Math.random() * 100),
    paths: STROKES.map(({ width, opacity }, i) => ({ d: curve(drifted[i]), width, opacity })),
    /* the ink spot where the marker first touched down, plus a short darker streak that fades into the base */
    spot: {
      cx: startX + 1.2,
      cy: startY - 0.3,
      rx: 2.7 + Math.random() * 0.5,
      ry: 5.4 + Math.random() * 0.8,
      tilt: (Math.random() * 2 - 1) * 18 /* degrees */,
      lump: { dx: 0.8 + Math.random() * 1, dy: -1.4 + Math.random() * 2.2 } /* a small second blob, so it isn't a perfect oval */,
    },
    tail: curve([startX + 1.2, startY - 0.3, startX + 14.1, startY - 2.7, startX + 28.2, startY - 3.96]),
  };
}

/* A hand-drawn highlighter swipe under its text. Drawn in an SVG, with a filter for the wobbly, grainy felt-tip look. */
export default function DateMarker({ children }: { children: ReactNode }) {
  const [marker] = useState(makeMarker);

  return (
    <span className="relative inline-block">
      <svg
        aria-hidden="true"
        viewBox="0 0 100 20"
        preserveAspectRatio="none"
        fill="none"
        strokeLinecap="round"
        className="pointer-events-none absolute -right-2 -bottom-3.5 -left-2 z-0 h-[0.6em] w-[calc(100%+1rem)] overflow-visible text-indigo"
      >
        <defs>
          {/* the ink runs a little dry toward the end, and the tail fades out completely */}
          <linearGradient id="marker-ink">
            <stop offset="0" stopColor="currentColor" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0.78" />
          </linearGradient>
          <linearGradient id="marker-tail">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.8" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          {/* the spot is darkest in the middle and eases out into nothing */}
          <radialGradient id="marker-spot">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.88" />
            <stop offset="0.4" stopColor="currentColor" stopOpacity="0.62" />
            <stop offset="0.7" stopColor="currentColor" stopOpacity="0.22" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
          {/* the line is drawn by sliding this mask to the right; its leading edge is soft, not a hard cut */}
          <linearGradient id="marker-reveal-fade">
            <stop offset="0" stopColor="white" />
            <stop offset="0.94" stopColor="white" />
            <stop offset="1" stopColor="black" />
          </linearGradient>
          {/* 175ms start delay on the streak: I tested it and this is the speed I like */}
          <mask id="marker-reveal" maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="60">
            <rect
              x="-40"
              y="-20"
              width="160"
              height="60"
              fill="url(#marker-reveal-fade)"
              className="animate-[marker-reveal_650ms_cubic-bezier(0.65,0,0.35,1)_175ms_both] motion-reduce:animate-none"
            />
          </mask>
          {/* the spot gets the same wobble and grain as the line, but not the dry patches, so it never fades out */}
          <filter id="marker-spot-rough" x="-60%" y="-60%" width="220%" height="220%">
            <feTurbulence type="fractalNoise" baseFrequency="0.35 0.3" numOctaves="2" seed={marker.seed + 3} result="wobble" />
            <feDisplacementMap in="SourceGraphic" in2="wobble" scale="3" xChannelSelector="R" yChannelSelector="G" result="rough" />
            <feTurbulence type="fractalNoise" baseFrequency="1.2 0.8" numOctaves="1" seed={marker.seed + 11} result="grain" />
            <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.6 0.64" result="grainAlpha" />
            <feComposite in="rough" in2="grainAlpha" operator="in" />
          </filter>
          {/* wobbly edges, then fine grain, then larger dry and pooled patches */}
          <filter id="marker-rough" x="-5%" y="-60%" width="110%" height="220%">
            <feTurbulence type="fractalNoise" baseFrequency="0.2 0.22" numOctaves="3" seed={marker.seed} result="wobble" />
            <feDisplacementMap in="SourceGraphic" in2="wobble" scale="3.3" xChannelSelector="R" yChannelSelector="G" result="rough" />
            <feTurbulence type="fractalNoise" baseFrequency="1.2 0.8" numOctaves="1" seed={marker.seed + 7} result="grain" />
            <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.8 0.55" result="grainAlpha" />
            <feComposite in="rough" in2="grainAlpha" operator="in" result="grainy" />
            <feTurbulence type="fractalNoise" baseFrequency="0.07 0.5" numOctaves="2" seed={marker.seed + 19} result="patches" />
            <feColorMatrix in="patches" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.7 0.68" result="patchAlpha" />
            <feComposite in="grainy" in2="patchAlpha" operator="in" />
          </filter>
        </defs>

        <g mask="url(#marker-reveal)">
          <g filter="url(#marker-rough)">
            {marker.paths.map(({ d, width, opacity }) => (
              <path key={d} d={d} stroke="url(#marker-ink)" strokeWidth={width} opacity={opacity} vectorEffect="non-scaling-stroke" />
            ))}
            <path d={marker.tail} stroke="url(#marker-tail)" strokeWidth={5} opacity={0.55} vectorEffect="non-scaling-stroke" />
          </g>
        </g>
        {/* the spot: an uneven blob, kept out of the line's dry-patch filter so it looks the same strength every open */}
        <g
          filter="url(#marker-spot-rough)"
          transform={`rotate(${marker.spot.tilt.toFixed(1)} ${marker.spot.cx.toFixed(2)} ${marker.spot.cy.toFixed(2)})`}
        >
          <g className="origin-center animate-[marker-spot-in_120ms_ease-out_380ms_both] [transform-box:fill-box] motion-reduce:animate-none">
            <ellipse cx={marker.spot.cx} cy={marker.spot.cy} rx={marker.spot.rx} ry={marker.spot.ry} fill="url(#marker-spot)" />
            <ellipse
              cx={marker.spot.cx + marker.spot.lump.dx}
              cy={marker.spot.cy + marker.spot.lump.dy}
              rx={marker.spot.rx * 0.6}
              ry={marker.spot.ry * 0.55}
              fill="url(#marker-spot)"
            />
          </g>
        </g>
      </svg>
      <span className="relative z-10">{children}</span>
    </span>
  );
}
