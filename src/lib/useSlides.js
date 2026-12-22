import { useCallback, useEffect, useRef } from "react";
import { reducedMotion } from "./shop";

const STIFFNESS = 74;
const DAMPING = 17;

// Drives a loop of full-width slides from one number: 0 shows the first slide, 1 the
// second, 1.5 is halfway to the third. A spring carries that number to its target, so a
// slide can be caught with the finger at any moment and thrown on. The slide that arrives
// moves over the one that leaves, and its products come in from further away.
// Only transforms are written, and only for the two slides on screen.
export function useSlides({ stage, count, onSettle, onDrag }) {
  const state = useRef({ position: 0, target: 0, speed: 0, frame: 0, time: 0 });
  const settle = useRef(onSettle);
  const drag = useRef(onDrag);
  settle.current = onSettle;
  drag.current = onDrag;

  const draw = useCallback(() => {
    const slides = stage.current?.children;
    if (!slides) return;
    const { position } = state.current;
    for (let i = 0; i < slides.length; i++) {
      const slide = slides[i];
      let offset = (((i - position) % count) + count) % count;
      if (offset > count / 2) offset -= count;
      // Rounded, or a slide that has arrived would keep a trace of the journey.
      if (Math.abs(offset) < 0.0004) offset = 0;
      const seen = Math.abs(offset) < 0.9995;
      if (slide.dataset.seen !== String(seen)) slide.dataset.seen = String(seen);
      if (!seen) continue;
      slide.style.zIndex = offset > 0 ? 2 : 1;
      slide.style.transform = `translate3d(${(offset > 0 ? offset : offset * 0.3) * 100}%,0,0)`;
      for (const layer of slide.querySelectorAll("[data-depth]"))
        layer.style.translate = `${(offset * Number(layer.dataset.depth) * (offset > 0 ? 1 : 0.2)).toFixed(2)}cqw 0`;
    }
  }, [stage, count]);

  const run = useCallback(() => {
    const now = state.current;
    if (now.frame) return;
    now.time = performance.now();
    const step = (time) => {
      // A long pause must not make the spring jump.
      let left = Math.min(0.05, Math.max(0.001, (time - now.time) / 1000));
      now.time = time;
      while (left > 0) {
        const slice = Math.min(left, 1 / 120);
        now.speed += (STIFFNESS * (now.target - now.position) - DAMPING * now.speed) * slice;
        now.position += now.speed * slice;
        left -= slice;
      }
      if (Math.abs(now.target - now.position) < 0.0004 && Math.abs(now.speed) < 0.004) {
        now.position = now.target;
        now.speed = 0;
        now.frame = 0;
        draw();
        return;
      }
      draw();
      now.frame = requestAnimationFrame(step);
    };
    now.frame = requestAnimationFrame(step);
  }, [draw]);

  // Moves to a slide the short way round, or by a number of slides.
  const go = useCallback((index, relative = false) => {
    const now = state.current;
    let target;
    if (relative) target = now.target + index;
    else {
      const here = ((now.target % count) + count) % count;
      let way = index - here;
      if (way > count / 2) way -= count;
      if (way < -count / 2) way += count;
      target = now.target + way;
    }
    now.target = target;
    settle.current(((target % count) + count) % count);
    if (reducedMotion()) {
      now.position = target;
      now.speed = 0;
      draw();
    } else run();
  }, [count, draw, run]);

  useEffect(() => {
    const now = state.current;
    draw();
    return () => {
      cancelAnimationFrame(now.frame);
      now.frame = 0;
    };
  }, [draw]);

  useEffect(() => {
    const node = stage.current;
    const now = state.current;
    let grip = null;
    let moved = false;
    function down(event) {
      if (event.button !== 0 || !event.isPrimary) return;
      moved = false;
      grip = { id: event.pointerId, x: event.clientX, y: event.clientY, from: 0, held: false, points: [] };
    }
    function move(event) {
      if (!grip || event.pointerId !== grip.id) return;
      const dx = event.clientX - grip.x;
      if (!grip.held) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - grip.y)) return;
        grip.held = true;
        grip.x = event.clientX;
        grip.from = now.position;
        moved = true;
        cancelAnimationFrame(now.frame);
        now.frame = 0;
        node.setPointerCapture(event.pointerId);
        drag.current(true);
      }
      grip.points.push([event.timeStamp, event.clientX]);
      if (grip.points.length > 6) grip.points.shift();
      const way = (event.clientX - grip.x) / node.clientWidth;
      now.position = grip.from - Math.max(-1, Math.min(1, way));
      draw();
    }
    function up(event) {
      if (!grip || event.pointerId !== grip.id) return;
      const { held, points } = grip;
      grip = null;
      if (!held) return;
      const [first, last] = [points[0], points.at(-1)];
      const time = last[0] - first[0];
      now.speed = time > 0 ? (-(last[1] - first[1]) / node.clientWidth / time) * 1000 : 0;
      const nearest = Math.round(now.position + Math.max(-0.6, Math.min(0.6, now.speed * 0.3)));
      now.target = Math.max(now.target - 1, Math.min(now.target + 1, nearest));
      settle.current(((now.target % count) + count) % count);
      drag.current(false);
      run();
    }
    // Letting go over a button after a swipe must not press it.
    function click(event) {
      if (!moved) return;
      moved = false;
      event.preventDefault();
      event.stopPropagation();
    }
    const still = (event) => event.preventDefault();
    node.addEventListener("pointerdown", down);
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerup", up);
    node.addEventListener("pointercancel", up);
    node.addEventListener("click", click, true);
    node.addEventListener("dragstart", still);
    return () => {
      node.removeEventListener("pointerdown", down);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", up);
      node.removeEventListener("pointercancel", up);
      node.removeEventListener("click", click, true);
      node.removeEventListener("dragstart", still);
    };
  }, [stage, count, draw, run]);

  return go;
}
