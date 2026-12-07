import { useRef } from "react";
import AppLink from "./AppLink";
import Icon from "./Icon";
import Media from "./Media";
import RevealTitle from "./RevealTitle";
import ScrollReveal from "./ScrollReveal";
import { easeInOut, span, useScrollFrame } from "../lib/useScrollFrame";
import { store } from "../data/store";
import styles from "./HomeDiscovery.module.css";

// A Pejë street-name plate hangs over a tinted map. While the section passes,
// the map closes in on the street and the plate swings gently on its screws.
export default function VisitShop() {
  const map = useRef(null);
  useScrollFrame(map, (box, element) => {
    if (!box) {
      element.style.removeProperty("--map-zoom");
      element.style.removeProperty("--swing");
      return;
    }
    const progress = span((innerHeight - box.top) / (innerHeight + box.height), 0.1, 0.9);
    element.style.setProperty("--map-zoom", (1 + 0.16 * easeInOut(progress)).toFixed(4));
    element.style.setProperty("--swing", progress.toFixed(4));
  });
  return (
    <section
      className={"wrap " + styles.visit}
      id="vizito-dyqanin"
      aria-labelledby="visit-title"
    >
      <ScrollReveal className={styles.visitCopy}>
        <span className={styles.eyebrow}>Dyqani ynë · Pejë</span>
        <RevealTitle id="visit-title">Eja t’i shohësh nga afër</RevealTitle>
        <div className={styles.visitAside}>
          <p>
            Na vizito në Pejë. Shiko koleksionin dhe pyet për modelin që të
            intereson.
          </p>
          <div className={styles.visitActions}>
            <AppLink className="btn btn-dark" to="/kontakti/">
              Si të na gjesh
            </AppLink>
            <a
              className={styles.mapLink}
              href={store.map}
              target="_blank"
              rel="noopener"
            >
              Hap hartën
              <Icon name="arrow" />
            </a>
          </div>
        </div>
      </ScrollReveal>
      <ScrollReveal variant="image" className={styles.map}>
        <div className={styles.mapZoom} ref={map}>
          <Media
            className={styles.mapPhoto}
            src="peje-map.webp"
            alt="Rruga Mbretëresha Teutë dhe qendra e Pejës"
          />
          <address className={styles.sign}>
            <span className={styles.signCity}>{store.city}</span>
            <span className={styles.signStreet}>{store.address}</span>
            <span className={styles.signShop}>ZIPO Mobil Shop</span>
          </address>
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
