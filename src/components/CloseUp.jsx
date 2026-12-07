import { useLayoutEffect, useRef, useState } from "react";
import AppLink from "./AppLink";
import Icon from "./Icon";
import Media from "./Media";
import { store } from "../data/store";
import { clamp01, easeInOut, easeOut, span, useScrollFrame } from "../lib/useScrollFrame";
import styles from "./CloseUp.module.css";

// Products waiting around the window. x/y place their centres as stage percentages,
// w sets their width in stage units, r their resting tilt and d how fast they pass
// the camera. mx/my/mw replace the placement on phones; phone: false leaves one out.
const products = [
  { src: "phone-air-blue.webp", x: 10, y: 23, w: 5.2, r: -10, d: 1.1, mx: 13, my: 12, mw: 10 },
  { src: "watch-se-3.webp", x: 30, y: 15, w: 5.6, r: 8, d: 0.8, phone: false },
  { src: "audio-airpods-pro-3.webp", x: 66, y: 14, w: 5.6, r: -6, d: 0.9, phone: false },
  { src: "phone-18-pro-max-burgundy.webp", x: 89, y: 22, w: 7.4, r: 10, d: 1.2, mx: 86, my: 12, mw: 14 },
  { src: "scooter-g2.webp", x: 12, y: 79, w: 7, r: 6, d: 1, mx: 14, my: 87, mw: 13 },
  { src: "tablet-air-blue.webp", x: 34, y: 85, w: 7, r: -8, d: 0.75, phone: false },
  { src: "moto-niu.webp", x: 86, y: 80, w: 10, r: -4, d: 1.15, mx: 85, my: 87, mw: 19 },
];
const stops = [1, 2, 5];
const corners = ["topLeft", "topRight", "bottomLeft", "bottomRight"];
const message = "Përshëndetje ZIPO! Dua të shoh nga afër një model në dyqan.";
const zoomLabel = (value) =>
  (Math.round(value * 10) / 10).toLocaleString("sq", { maximumFractionDigits: 1 }) + "×";

// Layout effect: the tall scrolling layout must be in place before the first paint.
function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);
  useLayoutEffect(() => {
    const media = matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

// A pinned scene after the visit section: a small camera window between the words
// grows to fill the screen while nearby products fly past, then zooms into the
// lenses and hands over to a short invitation. Reduced motion shows the final
// photo as a normal card.
export default function CloseUp() {
  const root = useRef(null);
  const stage = useRef(null);
  const stopNodes = useRef([]);
  const shown = useRef("");
  const motion = useMediaQuery("(prefers-reduced-motion: no-preference)");
  const phone = useMediaQuery("(max-width: 750px)");
  // Only photos that are shown are rendered, so none waits to load while hidden.
  const shownProducts = motion ? products.filter((product) => !phone || product.phone !== false) : [];

  function travel(section) {
    const pinTop = parseFloat(getComputedStyle(stage.current).top) || 0;
    return { pinTop, distance: section.offsetHeight - stage.current.offsetHeight };
  }

  useScrollFrame(root, (box, section) => {
    if (!box || !motion) return;
    const { pinTop, distance } = travel(section);
    const progress = distance > 0 ? clamp01((pinTop - box.top) / distance) : 0;
    const grow = easeInOut(span(progress, 0.04, 0.48));
    const fly = span(progress, 0, 0.48) ** 2;
    const zoom = easeInOut(span(progress, 0.48, 0.84));
    const caption = easeOut(span(progress, 0.64, 0.86));
    const style = section.style;
    style.setProperty("--grow", grow.toFixed(4));
    style.setProperty("--fly", fly.toFixed(4));
    style.setProperty("--zoom", zoom.toFixed(4));
    style.setProperty("--caption", caption.toFixed(4));
    section.toggleAttribute("data-caption", caption > 0.5);

    const value = 1 + grow + 3 * zoom;
    const active = value >= 5 ? 2 : value >= 2 ? 1 : 0;
    const label = active + zoomLabel(value);
    if (label === shown.current) return;
    shown.current = label;
    stopNodes.current.forEach((node, index) => {
      node.toggleAttribute("data-active", index === active);
      node.textContent = index === active ? zoomLabel(value) : String(stops[index]);
    });
  });

  // Keyboard focus on the invitation scrolls to the point where it is fully shown.
  function revealCaption() {
    const section = root.current;
    if (!motion || section.hasAttribute("data-caption")) return;
    const { pinTop, distance } = travel(section);
    const top = section.getBoundingClientRect().top + scrollY - pinTop + distance * 0.94;
    window.scrollTo({ top, behavior: "instant" });
  }

  return (
    <section
      className={styles.section}
      id="nga-afer"
      ref={root}
      data-motion={motion ? "on" : undefined}
      aria-labelledby="closeup-title"
    >
      <div className={styles.stage} ref={stage}>
        <h2 className={styles.title} id="closeup-title">
          <span className={styles.before}>Çdo detaj</span>{" "}
          <span className={styles.after}>ka rëndësi</span>
        </h2>
        <div className={styles.window}>
          <Media
            className={styles.photo}
            src="category-telefona.webp"
            alt="Kamerat e një iPhone 17 Pro nga afër"
          />
          <div className={styles.caption} onFocusCapture={revealCaption}>
            <span className={styles.eyebrow}>Në dyqan, në Pejë</span>
            <p>
              Ngjyrat, materialet dhe madhësitë duken ndryshe nga afër.
              Krahasoji në dyqan para se të zgjedhësh.
            </p>
            <div className={styles.actions}>
              <AppLink className="btn btn-light" to="/produktet/">
                Shfleto produktet
              </AppLink>
              <a
                className={styles.textLink}
                href={`${store.whatsapp}?text=${encodeURIComponent(message)}`}
                target="_blank"
                rel="noopener"
              >
                Pyet për një model
                <Icon name="arrow" />
              </a>
            </div>
          </div>
        </div>
        <div className={styles.products} aria-hidden="true">
          {shownProducts.map((product) => (
            <Media
              key={product.src}
              src={product.src}
              className={styles.product}
              style={{
                "--x": product.x,
                "--y": product.y,
                "--w": product.w,
                "--r": product.r,
                "--d": product.d,
                "--mx": product.mx,
                "--my": product.my,
                "--mw": product.mw,
              }}
            />
          ))}
        </div>
        {corners.map((corner) => (
          <span key={corner} className={styles.corner + " " + styles[corner]} aria-hidden="true" />
        ))}
        <div className={styles.zoomControl} aria-hidden="true">
          {stops.map((stop, index) => (
            <span
              key={stop}
              ref={(node) => { stopNodes.current[index] = node; }}
              data-active={index === 0 || undefined}
            >
              {index === 0 ? zoomLabel(stop) : stop}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
