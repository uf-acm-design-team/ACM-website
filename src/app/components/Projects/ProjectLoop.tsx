"use client";

import { useEffect, useRef, useState } from "react";

type NetworkInfo = { saveData?: boolean; effectiveType?: string };

/* Skip the clip for visitors who asked for less motion or less data, or who are on a slow
   connection. navigator.connection only exists in Chromium browsers; elsewhere we play it. */
function shouldPlayLoop() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const connection = (navigator as Navigator & { connection?: NetworkInfo }).connection;
  if (connection?.saveData) return false;
  if (connection?.effectiveType && ["slow-2g", "2g", "3g"].includes(connection.effectiveType)) return false;
  return true;
}

/**
 * A short muted loop of a site's own animation, played over its screenshot.
 * Nothing downloads until the panel is about to scroll into view, it pauses when it
 * scrolls away, and it fades in only once it's playing, so the screenshot covers the
 * gap (and stays as-is wherever the clip is skipped or autoplay is blocked).
 */
export default function ProjectLoop({ src }: { src: string }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const video = videoRef.current;
        if (entry.isIntersecting) {
          if (!shouldPlayLoop()) return;
          setLoad(true);
          video?.play().catch(() => {});
        } else {
          video?.pause();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapperRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
      {load && (
        <video
          ref={videoRef}
          src={src}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onPlaying={() => setPlaying(true)}
          className={`size-full object-cover transition-opacity duration-500 motion-reduce:hidden ${
            playing ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
