import { useEffect, useRef } from "react";

// Fades content in when it first scrolls into view. Nothing moves, so the page never
// seems to jump, and content the visitor can already see is left alone.
export default function ScrollReveal({ children, className, ready = true }) {
  const element = useRef(null);
  const shown = useRef(false);
  useEffect(() => {
    if (!ready || shown.current) return;
    const node = element.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!node || reduced.matches || !window.IntersectionObserver || !node.animate) return;
    let animation;
    let frame;
    const observer = new IntersectionObserver((entries) => {
      const entry = entries.find((item) => item.isIntersecting);
      if (!entry || !entry.boundingClientRect.height) return;
      observer.disconnect();
      shown.current = true;
      // A fast swipe or a jump lands in the middle of the content; leave it as it is.
      if (entry.boundingClientRect.top < innerHeight * 0.72) return;
      animation = node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease", fill: "backwards" });
    }, { rootMargin: "0px 0px -4% 0px" });
    // Let route scroll restoration and late section layout settle first.
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const box = node.getBoundingClientRect();
        if (box.height && box.top < innerHeight) shown.current = true;
        else observer.observe(node);
      });
    });
    const stop = () => {
      if (!reduced.matches) return;
      shown.current = true;
      observer.disconnect();
      animation?.cancel();
    };
    reduced.addEventListener("change", stop);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      animation?.cancel();
      reduced.removeEventListener("change", stop);
    };
  }, [ready]);
  return <div ref={element} className={className} data-scroll-reveal>{children}</div>;
}
