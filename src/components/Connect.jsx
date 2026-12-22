import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import Media from "./Media";
import ScrollReveal from "./ScrollReveal";
import { useCatalog } from "../data/CatalogContext";
import { store } from "../data/store";
import { inquiry, reducedMotion, whatsapp } from "../lib/shop";
import styles from "./Connect.module.css";

function useOnScreen(ref) {
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return onScreen;
}

// The message that opens in WhatsApp, shown for one product of the shop after another.
function Messages({ products }) {
  const root = useRef(null);
  const onScreen = useOnScreen(root);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!onScreen || products.length < 2 || reducedMotion()) return;
    const timer = setInterval(() => { if (!document.hidden) setIndex((value) => value + 1); }, 3600);
    return () => clearInterval(timer);
  }, [onScreen, products.length]);
  // Two are shown, the newest at the bottom, and the oldest one is on its way out.
  const shown = [index, index + 1, index + 2].map((position) => ({ position, product: products[position % products.length] }));
  return (
    <div className={styles.messages} ref={root} aria-hidden="true">
      {shown.map(({ position, product }, place) => (
        <a
          key={position}
          className={styles.message}
          data-place={place}
          href={inquiry(product)}
          target="_blank"
          rel="noopener"
          tabIndex={-1}
        >
          <Media className={styles.messagePhoto} src={product.thumbnail || product.image} />
          <span>Përshëndetje ZIPO! Më intereson <b>{product.name}</b>. A është në dispozicion?</span>
        </a>
      ))}
    </div>
  );
}

// Three columns of product photos that drift past each other, like a feed.
function Feed({ products }) {
  const root = useRef(null);
  const onScreen = useOnScreen(root);
  const columns = [0, 1, 2].map((column) => {
    const own = products.filter((_, index) => index % 3 === column);
    const list = own.length ? own : products.slice(0, 1);
    // Enough photos to be taller than the frame, whatever the number of products.
    return Array.from({ length: Math.min(9, Math.max(7, list.length)) }, (_, index) => list[index % list.length]);
  });
  return (
    <div className={styles.frame} ref={root} aria-hidden="true">
      <div className={styles.feed} data-running={onScreen || undefined}>
      {columns.map((column, index) => (
        <div className={styles.column} key={index} style={{ "--time": 26 + index * 7 + "s" }}>
          {[0, 1].map((copy) => (
            <div className={styles.strip} key={copy}>
              {column.map((product, place) => (
                <Media key={place} className={styles.post} src={product.thumbnail || product.image} />
              ))}
            </div>
          ))}
        </div>
      ))}
      </div>
    </div>
  );
}

export default function Connect() {
  const { products } = useCatalog();
  const pictured = products.filter((product) => product.image);
  if (!pictured.length) return null;
  return (
    <ScrollReveal>
      <div className={`wrap section ${styles.pair}`}>
        <section className={styles.tile} aria-labelledby="ask-title">
          <div className={styles.copy}>
            <h2 id="ask-title">Ke një pyetje për një model?</h2>
            <p>Zgjidh produktin dhe na shkruaj. Mesazhi është gati, ti vetëm e dërgon.</p>
            <a className="btn btn-main" href={whatsapp("Përshëndetje ZIPO! Kam një pyetje për një model.")} target="_blank" rel="noopener">
              <Icon name="message" /> Na shkruaj në WhatsApp
            </a>
          </div>
          <Messages products={pictured} />
        </section>
        <section className={`${styles.tile} ${styles.instagram}`} id="instagram" aria-labelledby="instagram-title">
          <div className={styles.copy}>
            <h2 id="instagram-title">Na ndiq në Instagram</h2>
            <p>Shiko më shumë produkte te @mobilshopzipo.</p>
            <a className="btn btn-light" href={store.instagram} target="_blank" rel="noopener">
              <Icon name="instagram" /> Vizito profilin
            </a>
          </div>
          <Feed products={pictured} />
        </section>
      </div>
    </ScrollReveal>
  );
}
