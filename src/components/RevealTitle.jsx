import { Fragment, useEffect, useRef } from "react";
import { useCatalog } from "../data/CatalogContext";

// A heading whose words rise out of a clipped line when it first scrolls into view.
// Like ScrollReveal, it stays fully visible by default and never hides text the
// visitor can already see; reduced motion keeps it static. It waits for the catalog
// so headings further down are measured where they will finally sit.
export default function RevealTitle({ as: Tag = "h2", children, ...props }) {
  const heading = useRef(null);
  const shown = useRef(false);
  const { loading } = useCatalog();
  useEffect(() => {
    const element = heading.current;
    if (loading || shown.current) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (!element || reduced.matches || !window.IntersectionObserver || !element.animate) return;
    const mobile = matchMedia("(max-width: 750px)").matches;
    let animations = [];
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        shown.current = true;
        // A fast swipe or anchor jump can land on the heading; leave it as it is.
        if (element.getBoundingClientRect().top < innerHeight) return;
        animations = [...element.querySelectorAll("[data-word]")].map((word, index) =>
          word.animate(
            [{ transform: "translateY(110%)" }, { transform: "none" }],
            {
              duration: mobile ? 620 : 900,
              delay: 60 + index * (mobile ? 45 : 70),
              easing: "cubic-bezier(.16,1,.3,1)",
              fill: "backwards",
            },
          ),
        );
      },
      { rootMargin: "0px 0px 120px 0px" },
    );
    // Let route scroll restoration settle before deciding what is already visible.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (element.getBoundingClientRect().top < innerHeight) shown.current = true;
        else observer.observe(element);
      });
    });
    const stop = () => {
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
    };
    reduced.addEventListener("change", stop);
    return () => {
      cancelAnimationFrame(frame);
      stop();
      reduced.removeEventListener("change", stop);
    };
  }, [loading]);
  const words = String(children).split(" ");
  return (
    <Tag ref={heading} {...props}>
      {words.map((word, index) => (
        <Fragment key={index}>
          {index > 0 && " "}
          <span className="reveal-word">
            <span data-word>{word}</span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
