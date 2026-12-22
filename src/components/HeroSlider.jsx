import { useEffect, useMemo, useRef, useState } from "react";
import AppLink from "./AppLink";
import Icon from "./Icon";
import Media from "./Media";
import { formatPrice } from "./ProductPrice";
import { useCatalog } from "../data/CatalogContext";
import { categories as initialCategories } from "../data/catalog";
import { heroSlides } from "../data/heroSlides";
import { catalogUrl } from "../data/store";
import { imageUrl } from "../lib/backend";
import { startingPrice } from "../lib/shop";
import { useSlides } from "../lib/useSlides";
import styles from "./HeroSlider.module.css";

const place = ({ x, y, w, turn = 0, phone }) => ({
  "--x": x, "--y": y, "--w": w, "--turn": turn + "deg",
  "--mx": phone?.x ?? x, "--my": phone?.y ?? y, "--mw": phone?.w ?? w,
});

function Slide({ slide, active, first, warm }) {
  const Title = first ? "h1" : "h2";
  const Action = slide.href ? "a" : AppLink;
  return (
    <article
      className={styles.slide}
      aria-hidden={!active}
      inert={!active}
      data-active={active || undefined}
      data-photo={slide.photo ? "" : undefined}
      style={{ "--ink": slide.ink, "--from": slide.from, "--to": slide.to2 }}
    >
      <div className={`wrap ${styles.inner}`}>
        <div className={styles.copy} data-depth="9">
          <Title>{slide.title.map((line) => <span key={line}>{line}</span>)}</Title>
          {slide.text && <p>{slide.text}</p>}
          <div className={styles.actions}>
            <Action
              className={styles.action}
              {...(slide.href ? { href: slide.href, target: "_blank", rel: "noopener" } : { to: slide.to })}
            >
              {slide.action}<Icon name="chevronRight" />
            </Action>
            {slide.price != null && (
              <p className={styles.price}>Duke filluar nga <b>{formatPrice(slide.price)}</b></p>
            )}
          </div>
        </div>
        {slide.items && (
          <div className={styles.art} aria-hidden="true">
            {(first || warm) && slide.items.map((item) => (
              <div key={item.src} className={styles.item} data-depth={item.depth} style={place(item)}>
                <Media src={item.src} eager fetchPriority={first ? "high" : undefined} draggable="false" />
              </div>
            ))}
          </div>
        )}
      </div>
      {slide.photo && warm && (
        <div className={styles.photo} aria-hidden="true">
          <Media
            src={slide.photo.src}
            srcSet={`${imageUrl(slide.photo.small)} 800w, ${imageUrl(slide.photo.src)} 1600w`}
            sizes="(max-width: 750px) 100vw, 62vw"
            eager
            draggable="false"
          />
        </div>
      )}
    </article>
  );
}

// The banner at the top of the home page. It moves on by itself every few seconds: the
// filling dot is the clock, so anything that pauses the dot pauses the banner too.
export default function HeroSlider() {
  const { categories, products, loading, error } = useCatalog();
  const stage = useRef(null);
  const root = useRef(null);
  const [active, setActive] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [held, setHeld] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [warm, setWarm] = useState(false);
  const shelf = loading || error ? initialCategories : categories;
  const slides = useMemo(() => heroSlides
    .map((slide) => {
      if (!slide.category) return slide;
      const category = shelf.find((item) => item.id === slide.category);
      return category && {
        ...slide,
        title: [category.name],
        text: category.description,
        to: catalogUrl(category.id),
        price: startingPrice(products, category.id),
      };
    })
    .filter(Boolean), [shelf, products]);
  const go = useSlides({ stage, count: slides.length, onSettle: setActive, onDrag: setDragging });

  // The other slides load once the first one and the rest of the page have what they need.
  useEffect(() => {
    let timer = 0;
    const start = () => { timer = setTimeout(() => setWarm(true), 500); };
    if (document.readyState === "complete") start();
    else addEventListener("load", start, { once: true });
    return () => {
      clearTimeout(timer);
      removeEventListener("load", start);
    };
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const playing = warm && onScreen && !stopped && !held && !dragging;
  return (
    <section
      className={styles.hero}
      ref={root}
      aria-roledescription="karusel"
      aria-label="Zbulo koleksionin ZIPO"
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHeld(true); }}
      onPointerLeave={() => setHeld(false)}
      onFocus={(event) => { if (event.target.matches(":focus-visible")) setHeld(true); }}
      onBlur={() => setHeld(false)}
    >
      <div className={styles.stage} ref={stage} data-dragging={dragging || undefined}>
        {slides.map((slide, index) => (
          <Slide key={slide.id} slide={slide} active={index === active} first={index === 0} warm={warm} />
        ))}
      </div>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.play}
          aria-label={stopped ? "Lëviz pamjet" : "Ndalo lëvizjen"}
          onClick={() => setStopped((value) => !value)}
        >
          <Icon name={stopped ? "play" : "pause"} />
        </button>
        {slides.map((slide, index) => (
          <button
            type="button"
            key={slide.id}
            className={styles.dot}
            aria-label={slide.title.join(" ")}
            aria-current={index === active ? "true" : undefined}
            onClick={() => go(index)}
          >
            <span>
              {index === active && (
                <i data-playing={playing || undefined} onAnimationEnd={() => go(1, true)} />
              )}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
