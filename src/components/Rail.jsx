import { Children, useCallback, useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { reducedMotion } from "../lib/shop";
import styles from "./Rail.module.css";

// A row of cards that scrolls sideways and always stops on a card. Fingers use the
// browser's own scrolling; a mouse can drag it or use the arrows. The arrows and dots
// only appear when there is more than fits.
export default function Rail({ title, titleId, link, children, label, wide = false }) {
  const track = useRef(null);
  const [view, setView] = useState({ page: 0, pages: 1, start: true, end: true });
  const count = Children.count(children);

  const steps = useCallback(() => {
    const node = track.current;
    const cards = [...node.children].map((card) => card.offsetLeft);
    const inset = cards[0] || 0;
    const most = node.scrollWidth - node.clientWidth;
    const stride = cards.length > 1 ? cards[1] - cards[0] : node.clientWidth;
    const fit = Math.max(1, Math.round((node.clientWidth - inset) / stride));
    return { most, page: stride * fit, pages: most < 4 ? 1 : Math.ceil((most - 4) / (stride * fit)) + 1 };
  }, []);

  useEffect(() => {
    const node = track.current;
    let frame = 0;
    function read() {
      frame = 0;
      const { most, page, pages } = steps();
      const at = node.scrollLeft;
      const next = {
        pages,
        page: at > most - 4 ? pages - 1 : Math.min(pages - 1, Math.round(at / page)),
        start: at < 4,
        end: at > most - 4,
      };
      setView((now) => (Object.keys(next).every((key) => now[key] === next[key]) ? now : next));
    }
    const schedule = () => { frame ||= requestAnimationFrame(read); };
    node.addEventListener("scroll", schedule, { passive: true });
    const sizes = new ResizeObserver(schedule);
    sizes.observe(node);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      node.removeEventListener("scroll", schedule);
      sizes.disconnect();
    };
  }, [steps, count]);

  function turn(page) {
    const { most, page: width } = steps();
    track.current.scrollTo({
      left: Math.max(0, Math.min(most, page * width)),
      behavior: reducedMotion() ? "instant" : "smooth",
    });
  }

  // Dragging with a mouse. Touch keeps the browser's own, smoother scrolling.
  useEffect(() => {
    const node = track.current;
    let grip = null;
    let moved = false;
    function down(event) {
      moved = false;
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      grip = { id: event.pointerId, x: event.clientX, from: node.scrollLeft, points: [] };
    }
    function move(event) {
      if (!grip) return;
      const way = event.clientX - grip.x;
      if (!moved) {
        if (Math.abs(way) < 6) return;
        moved = true;
        node.setPointerCapture(grip.id);
        node.dataset.dragging = "";
      }
      grip.points.push([event.timeStamp, event.clientX]);
      if (grip.points.length > 5) grip.points.shift();
      node.scrollLeft = grip.from - way;
    }
    function up() {
      if (!grip) return;
      const { points } = grip;
      grip = null;
      if (!moved) return;
      const time = points.at(-1)[0] - points[0][0];
      const speed = time > 0 ? -(points.at(-1)[1] - points[0][1]) / time : 0;
      const cards = [...node.children].map((card) => card.offsetLeft - node.children[0].offsetLeft);
      const goal = node.scrollLeft + speed * 260;
      const left = cards.reduce((best, card) => (Math.abs(card - goal) < Math.abs(best - goal) ? card : best), 0);
      node.scrollTo({ left, behavior: reducedMotion() ? "instant" : "smooth" });
      const release = () => { delete node.dataset.dragging; };
      if ("onscrollend" in node) node.addEventListener("scrollend", release, { once: true });
      setTimeout(release, 900);
    }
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
  }, []);

  const more = view.pages > 1;
  return (
    <div className={styles.rail} data-wide={wide || undefined}>
      <div className="section-heading">
        <h2 id={titleId}>{title}</h2>
        <div className="heading-tools">
          {link}
          {more && (
            <div className={styles.arrows}>
              <button type="button" aria-label="Para" disabled={view.start} onClick={() => turn(view.page - 1)}>
                <Icon name="chevronLeft" />
              </button>
              <button type="button" aria-label="Pas" disabled={view.end} onClick={() => turn(view.page + 1)}>
                <Icon name="chevronRight" />
              </button>
            </div>
          )}
        </div>
      </div>
      <div className={styles.track} ref={track} data-rail role="group" aria-label={label || title}>
        {children}
      </div>
      {more && view.pages <= 12 && (
        <div className={styles.dots} aria-hidden="true">
          {Array.from({ length: view.pages }, (_, page) => (
            <button type="button" tabIndex={-1} key={page} data-active={page === view.page || undefined} onClick={() => turn(page)}>
              <span />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
