import { useEffect, useRef } from "react";

export const clamp01 = (value) => Math.min(1, Math.max(0, value));
// Progress of `value` between `start` and `end`, clamped to 0–1.
export const span = (value, start, end) => clamp01((value - start) / (end - start));
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOut = (t) => 1 - (1 - t) ** 3;

// Calls `render(box, element)` at most once per frame while the element is near
// the viewport and the page scrolls or the element or window resizes. With reduced motion it calls
// `render(null, element)` once so the element can return to its static layout.
// Only one bounding-box read happens per frame; offscreen work is suspended.
export function useScrollFrame(ref, render) {
  const latest = useRef(render);
  latest.current = render;
  useEffect(() => {
    const element = ref.current;
    if (!element || !window.IntersectionObserver) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    function update() {
      frame = 0;
      latest.current(reduced.matches ? null : element.getBoundingClientRect(), element);
    }
    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(update);
    }
    function motionChanged() {
      cancelAnimationFrame(frame);
      update();
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      },
      { rootMargin: "120px 0px" },
    );
    observer.observe(element);
    // Layout changes (fonts, images, the motion layout switching on) need a fresh frame too.
    const sizes = window.ResizeObserver ? new ResizeObserver(schedule) : null;
    sizes?.observe(element);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", motionChanged);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizes?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", motionChanged);
    };
  }, [ref]);
}
