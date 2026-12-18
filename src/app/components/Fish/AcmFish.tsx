/*
 * The ACM fish, shared by the Hero ocean (HeroOcean.tsx) and the About bowl (AboutFish.tsx).
 *
 * Model, facing right (direction of travel). Body: a lens of two equal circular arcs with a
 * softly rounded nose. Tail: two arcs of the same radius plus a straight back edge, with its
 * two outer corners rounded, touching the body at a single point (-4.84, 0). 24 units long,
 * centred on (0, 0).
 */
export const FISH_BODY =
  "M11.57-0.67A9.74 9.74 0 0 0-4.84 0A9.74 9.74 0 0 0 11.57 0.67Q12 0 11.57-0.67Z";
export const FISH_TAIL =
  "M-4.84 0A9.74 9.74 0 0 0-11.28-4.64Q-11.96-4.76-11.72-4.1L-9.15 3.09Q-8.91 3.75-8.3 3.42A9.74 9.74 0 0 0-4.84 0Z";
export const FISH_VIEW = { x: -12.5, y: -5.5, w: 25, h: 11 }; // viewBox around body + tail
export const FISH_LENGTH = 24; // fish units, nose to tail
export const FISH_TAIL_PIVOT_X = -4.84; // where the tail meets the body

// Tail wag: the tail swings around its joint, and the head sways the other way, less.
export const FISH_TAIL_SWING = 8; // degrees at cruise
export const FISH_BODY_YAW = 2.5; // degrees the head sways, opposite the tail

/** One swing of a steady wag (from -degrees to +degrees), for an alternating animation. */
export function wagKeyframes(degrees: number): Keyframe[] {
  return [{ transform: `rotate(${-degrees}deg)` }, { transform: `rotate(${degrees}deg)` }];
}

type AcmFishProps = {
  /** CSS length of one fish unit (the fish is 24 units long), e.g. "2px" or "0.58cqw". */
  unit: string;
  fill?: string;
};

/**
 * A fish centred on its parent's top-left corner, facing right. Move and turn the parent.
 * To wag, animate [data-tail] with wagKeyframes(FISH_TAIL_SWING) and [data-yaw] with
 * wagKeyframes(FISH_BODY_YAW) in opposite phase. Both are plain elements (not <svg>), so
 * those animations stay on the compositor.
 */
export default function AcmFish({ unit, fill = "white" }: AcmFishProps) {
  const u = (n: number) => `calc(${n} * ${unit})`;
  const art = {
    position: "absolute",
    left: u(FISH_VIEW.x),
    top: u(FISH_VIEW.y),
    width: u(FISH_VIEW.w),
    height: u(FISH_VIEW.h),
    overflow: "visible",
  } as const;
  const viewBox = `${FISH_VIEW.x} ${FISH_VIEW.y} ${FISH_VIEW.w} ${FISH_VIEW.h}`;

  return (
    <div data-yaw className="absolute top-0 left-0">
      <svg viewBox={viewBox} style={art} fill={fill} aria-hidden="true" focusable="false">
        <path d={FISH_BODY} />
      </svg>
      <div data-tail className="absolute top-0 left-0" style={{ transformOrigin: `${u(FISH_TAIL_PIVOT_X)} 0` }}>
        <svg viewBox={viewBox} style={art} fill={fill} aria-hidden="true" focusable="false">
          <path d={FISH_TAIL} />
        </svg>
      </div>
    </div>
  );
}
