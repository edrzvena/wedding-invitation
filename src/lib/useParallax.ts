import { useEffect, useRef } from "react";

/**
 * Moves the referenced element down by `strength` × its container's scroll progress, giving the
 * hero photo a light parallax. One transform per frame, nothing when reduced motion is requested.
 */
export function useParallax<T extends HTMLElement>(strength = 0.18) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    const container = el?.parentElement;
    if (!el || !container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, height } = container.getBoundingClientRect();
      if (top > 0 || -top > height) return; // only while the hero is scrolling out
      el.style.transform = `translate3d(0, ${(-top * strength).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [strength]);

  return ref;
}
