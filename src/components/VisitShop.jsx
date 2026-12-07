import { useRef } from "react";
import AppLink from "./AppLink";
import Media from "./Media";
import RevealTitle from "./RevealTitle";
import ScrollReveal from "./ScrollReveal";
import { easeInOut, span, useScrollFrame } from "../lib/useScrollFrame";
import { store } from "../data/store";
import styles from "./HomeDiscovery.module.css";

export default function VisitShop() {
  const map = useRef(null);
  // The map slowly closes in on the shop's street while the section passes by.
  useScrollFrame(map, (box, element) => {
    if (!box) return element.style.removeProperty("--map-zoom");
    const progress = span((innerHeight - box.top) / (innerHeight + box.height), 0.1, 0.9);
    element.style.setProperty("--map-zoom", (1 + 0.16 * easeInOut(progress)).toFixed(4));
  });
  return (
    <section
      className={"wrap " + styles.visit}
      id="vizito-dyqanin"
      aria-labelledby="visit-title"
    >
      <ScrollReveal className={styles.visitCopy}>
        <RevealTitle id="visit-title">Eja t’i shohësh nga afër</RevealTitle>
        <p>
          Na vizito në Pejë. Shiko koleksionin dhe pyet për modelin që të
          intereson.
        </p>
        <address>
          {store.address}
          <br />
          {store.city}
        </address>
        <div className={styles.visitActions}>
          <AppLink className="btn btn-dark" to="/kontakti/">
            Si të na gjesh
          </AppLink>
          <a
            className="section-link"
            href={store.map}
            target="_blank"
            rel="noopener"
          >
            Hap hartën
          </a>
        </div>
      </ScrollReveal>
      <ScrollReveal variant="image" className={styles.map}>
        <div className={styles.mapZoom} ref={map}>
          <Media
            className={styles.mapPhoto}
            src="peje-map.webp"
            alt="Rruga Mbretëresha Teutë dhe qendra e Pejës"
          />
        </div>
        <small>
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener"
          >
            © OpenStreetMap contributors
          </a>
        </small>
      </ScrollReveal>
    </section>
  );
}
