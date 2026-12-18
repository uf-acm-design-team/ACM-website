"use client";

import { useEffect, useRef } from "react";
import AcmFish, {
  FISH_BODY_YAW,
  FISH_LENGTH,
  FISH_TAIL_SWING,
  wagKeyframes,
} from "@/app/components/Fish/AcmFish";

/*
 * Three ACM fish swimming slowly in the About bowl. Sits over the bowl image, in the same
 * 412×400 box (bowl coordinates below are in that box's px, from fishbowl.svg).
 *
 * Each fish swims a long, flat circuit: left along one lane, a small loop at the end (up and
 * over, or down and under), right along a parallel lane, another loop, and back. The fish
 * just keeps rotating with its path, so turning around is one smooth curl instead of a flip.
 * The lanes bow out a few px so the swim isn't ruler-straight. Each fish starts where the
 * Figma bowl draws it, facing left, so the still frame (reduced motion, or before JS runs)
 * looks exactly like the design.
 *
 * Performance: the paths are sampled once into Web Animations on plain elements (transform
 * only), using container units so they scale with the bowl, and run on the compositor. They
 * pause while the bowl is off screen and never start for reduced motion.
 */

type FishSpec = {
  start: [number, number]; // where it is drawn in the design (centre), facing left
  length: number; // px, nose to tail
  opacity: number;
  blur?: number; // px; the far fish is slightly soft in the design
  lane: number; // half the length of a straight lane; lanes are centred on start x
  loop: number; // radius of the turn-around loop
  over: boolean; // true: loops up and over (return lane above); false: down and under
  bow: number; // how far the middle of each lane bows out, px
  speed: number; // px/s
  wag: number; // ms per tail swing
};

// Checked to keep every fish inside the glass and well below the waterline, including
// mid-loop, when it points straight up or down.
const FISH: FishSpec[] = [
  // far (drawn first, so behind)
  { start: [261.6, 333.1], length: 34, opacity: 0.62, blur: 0.4, lane: 60, loop: 12, over: true, bow: 2.5, speed: 6.5, wag: 760 },
  // middle
  { start: [218.6, 305.5], length: 46, opacity: 0.82, lane: 78, loop: 16, over: false, bow: 3, speed: 8, wag: 680 },
  // near
  { start: [165.1, 339.4], length: 57.3, opacity: 0.82, lane: 50, loop: 18, over: true, bow: 4, speed: 9, wag: 620 },
];

const BOX = { w: 412, h: 400 };
const SAMPLES_PER_SECOND = 5; // keyframes along the path; linear between them
const STEP = 0.5; // px between points when tracing a path

const r = (n: number) => Math.round(n * 1000) / 1000;

// The fish art faces right. Flipped top to bottom and turned 180° it faces left exactly as
// the design draws it; any other heading is just more rotation, so loops never flip it.
function place(x: number, y: number, heading: number) {
  return `translate(${r((x / BOX.w) * 100)}cqw,${r((y / BOX.h) * 100)}cqh) rotate(${r(heading)}deg) scaleY(-1)`;
}

// A fish's whole circuit as points, starting at its design position heading left.
function tracePath(f: FishSpec): [number, number][] {
  const [sx, sy] = f.start;
  const d = f.over ? 1 : -1; // 1: loops go up and over; -1: down and under
  const R = f.loop;
  const xL = sx - f.lane;
  const xR = sx + f.lane;
  const yA = sy - d * f.bow; // left-going lane, before bowing (the start is mid-lane, fully bowed)
  const yB = yA - 2 * d * R; // right-going lane
  const pts: [number, number][] = [];

  // A straight lane, bowed outward by up to f.bow in the middle (flat where it meets a loop).
  const lane = (from: number, to: number, y: number, out: number) => {
    const n = Math.ceil(Math.abs(to - from) / STEP);
    for (let i = 0; i < n; i++) {
      const x = from + ((to - from) * i) / n;
      pts.push([x, y + out * f.bow * Math.sin((Math.PI * (x - xL)) / (xR - xL)) ** 2]);
    }
  };
  // Half a loop of radius R from (x, y), out to the side (-1 left, 1 right) and back.
  const loop = (x: number, y: number, side: number) => {
    const n = Math.ceil((Math.PI * R) / STEP);
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * i) / n;
      pts.push([x + side * R * Math.sin(a), y + side * d * R * (1 - Math.cos(a))]);
    }
  };

  lane(sx, xL, yA, d); // left, from the design position
  loop(xL, yA, -1);
  lane(xL, xR, yB, -d); // right
  loop(xR, yB, 1);
  lane(xR, sx, yA, d); // left, back to the start
  return pts;
}

// Keyframes at even spacing along the path, so the fish swims at a steady speed.
function swimKeyframes(f: FishSpec): { frames: Keyframe[]; duration: number } {
  const pts = tracePath(f);
  const n = pts.length;
  const at = (i: number) => pts[((i % n) + n) % n];
  const along = [0];
  for (let i = 1; i <= n; i++) {
    const [x0, y0] = at(i - 1);
    const [x1, y1] = at(i);
    along.push(along[i - 1] + Math.hypot(x1 - x0, y1 - y0));
  }
  const total = along[n];
  const duration = total / f.speed;
  const count = Math.round(duration * SAMPLES_PER_SECOND);
  const frames: Keyframe[] = [];
  let j = 0;
  let prev = 180; // degrees; kept continuous so a loop never spins back the short way
  for (let k = 0; k <= count; k++) {
    const s = (total * k) / count;
    while (j < n - 1 && along[j + 1] <= s) j++;
    const [x, y] = at(j);
    const [ax, ay] = at(j - 2);
    const [bx, by] = at(j + 2);
    let heading = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
    heading += 360 * Math.round((prev - heading) / 360);
    prev = heading;
    frames.push({ transform: place(x, y, heading) });
  }
  return { frames, duration };
}

export default function AboutFish() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const swim = FISH.map(swimKeyframes);
    let anims: Animation[] = [];
    let inView = false;

    const stop = () => {
      anims.forEach((a) => a.cancel());
      anims = [];
    };
    const start = () => {
      stop();
      if (reduce.matches) return; // stay on the design's still frame
      layer.querySelectorAll<HTMLElement>("[data-swim]").forEach((el, i) => {
        const f = FISH[i];
        const wag = { duration: f.wag, iterations: Infinity, direction: "alternate", easing: "ease-in-out" } as const;
        anims.push(
          el.animate(swim[i].frames, { duration: swim[i].duration * 1000, iterations: Infinity }),
          el.querySelector("[data-tail]")!.animate(wagKeyframes(FISH_TAIL_SWING), wag),
          // the head sways the other way: same timing, opposite angle
          el.querySelector("[data-yaw]")!.animate(wagKeyframes(-FISH_BODY_YAW), wag),
        );
      });
      if (!inView) anims.forEach((a) => a.pause());
    };

    // Only swim while the bowl is on screen.
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      anims.forEach((a) => (inView ? a.play() : a.pause()));
    });
    io.observe(layer);
    reduce.addEventListener("change", start);
    start();

    return () => {
      io.disconnect();
      reduce.removeEventListener("change", start);
      stop();
    };
  }, []);

  return (
    // Clipped to the inside of the glass, then to below the waterline (its lowest point is
    // y 183.5 of 400), so a fish can never cross the glass, the rim or the labels.
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 [container-type:size] [clip-path:ellipse(49.3%_47.9%_at_50%_51.25%)]"
    >
      <div className="absolute inset-0 [clip-path:inset(50%_0_0_0)]">
        {FISH.map((f, i) => (
          <div
            key={i}
            data-swim
            className="absolute top-0 left-0"
            style={{
              transform: place(f.start[0], f.start[1], 180),
              opacity: f.opacity,
              filter: f.blur ? `blur(${f.blur}px)` : undefined,
            }}
          >
            <AcmFish unit={`${r((f.length / FISH_LENGTH / BOX.w) * 100)}cqw`} />
          </div>
        ))}
      </div>
    </div>
  );
}
