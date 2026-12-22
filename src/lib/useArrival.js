import { useEffect, useState } from "react";

// "waiting" while the element is still below the screen, "playing" once it scrolls in.
// Content the visitor can already see, and reduced motion, stay as they are (undefined).
export function useArrival(ref) {
  const [state, setState] = useState();
  useEffect(() => {
    const element = ref.current;
    if (!element || !window.IntersectionObserver) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (element.getBoundingClientRect().top < innerHeight) return;
    setState("waiting");
    const observer = new IntersectionObserver(
      ([entry]) => {
        // A section scrolled past in one jump has nothing left to play.
        if (!entry.isIntersecting && entry.boundingClientRect.top >= 0) return;
        observer.disconnect();
        setState(entry.isIntersecting ? "playing" : undefined);
      },
      { threshold: [0, 0.22] },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return state;
}
