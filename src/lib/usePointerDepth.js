import { useEffect } from "react";

// Writes the pointer position as --px and --py (-1 to 1, eased) on the element, so its
// children can shift by their own depth. The loop runs only while something moves.
// Touch screens and reduced motion keep everything where it is.
export function usePointerDepth(ref) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const mouse = matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const now = [0, 0];
    const target = [0, 0];
    let frame = 0;
    let last = 0;

    function tick(time) {
      const step = 1 - Math.exp(-Math.min(64, last ? time - last : 16) / 170);
      last = time;
      let moving = false;
      now.forEach((value, i) => {
        const next = value + (target[i] - value) * step;
        const settled = Math.abs(target[i] - next) < 0.002;
        now[i] = settled ? target[i] : next;
        moving ||= !settled;
      });
      element.style.setProperty("--px", now[0].toFixed(4));
      element.style.setProperty("--py", now[1].toFixed(4));
      frame = moving ? requestAnimationFrame(tick) : 0;
    }
    function aim(x, y) {
      target[0] = x;
      target[1] = y;
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    }
    const move = (event) => {
      if (event.pointerType === "touch" || !mouse.matches || reduced.matches) return;
      aim((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1);
    };
    const rest = () => aim(0, 0);
    element.addEventListener("pointermove", move, { passive: true });
    element.addEventListener("pointerleave", rest);
    reduced.addEventListener("change", rest);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", rest);
      reduced.removeEventListener("change", rest);
    };
  }, [ref]);
}
