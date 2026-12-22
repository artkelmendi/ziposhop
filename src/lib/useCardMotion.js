import { useLayoutEffect, useRef } from "react";
import { reducedMotion } from "./shop";

const glide = "cubic-bezier(0.16, 1, 0.3, 1)";

// When filters or sorting change the products, the cards that stay glide to their new
// places and the new ones fade in. `order` is a string that changes with the list.
export function useCardMotion(grid, order) {
  const places = useRef(null);
  useLayoutEffect(() => {
    const node = grid.current;
    if (!node) {
      places.current = null;
      return;
    }
    const before = places.current;
    const still = reducedMotion();
    const cards = [...node.children].filter((card) => card.dataset.product);
    // Everything is measured first and moved afterwards.
    const now = cards.map((card) => {
      const running = card.getAnimations().filter((animation) => animation.id === "place");
      const shift = running.length ? new DOMMatrix(getComputedStyle(card).transform) : { e: 0, f: 0 };
      return { card, running, shift, x: card.offsetLeft, y: card.offsetTop };
    });
    places.current = new Map(now.map(({ card, x, y }) => [card.dataset.product, { x, y }]));
    if (!before || still) return;
    for (const { card, running, shift, x, y } of now) {
      const from = before.get(card.dataset.product);
      if (!from) {
        card.animate([{ opacity: 0, transform: "scale(0.95)" }, { opacity: 1, transform: "none" }], { duration: 460, easing: glide });
        continue;
      }
      // A card that is still on its way continues from where it is.
      const dx = from.x + shift.e - x;
      const dy = from.y + shift.f - y;
      if (Math.abs(dx) + Math.abs(dy) < 1) continue;
      running.forEach((animation) => animation.cancel());
      card.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 640, easing: glide, id: "place" });
    }
  }, [grid, order]);
}
