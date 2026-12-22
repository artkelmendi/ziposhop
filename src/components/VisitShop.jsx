import { useRef } from "react";
import AppLink from "./AppLink";
import Icon from "./Icon";
import ScrollReveal from "./ScrollReveal";
import StreetMap, { MapCredit } from "./StreetMap";
import { easeInOut, span, useScrollFrame } from "../lib/useScrollFrame";
import { store } from "../data/store";
import styles from "./VisitShop.module.css";

// The shop's street with its name plate. While the section passes, the map closes in on
// the street and the plate settles onto it.
export default function VisitShop() {
  const map = useRef(null);
  useScrollFrame(map, (box, element) => {
    if (!box) {
      element.style.removeProperty("--map-zoom");
      element.style.removeProperty("--swing");
      return;
    }
    const progress = span((innerHeight - box.top) / (innerHeight + box.height), 0.1, 0.9);
    element.style.setProperty("--map-zoom", (1 + 0.2 * easeInOut(progress)).toFixed(4));
    element.style.setProperty("--swing", progress.toFixed(4));
  });
  return (
    <ScrollReveal>
      <section className="wrap section" id="vizito-dyqanin" aria-labelledby="visit-title">
        <div className={`split ${styles.visit}`}>
          <div className={styles.map}>
            <StreetMap mapRef={map} photoClass={styles.photo} alt="Rruga Mbretëresha Teutë dhe qendra e Pejës" />
            <MapCredit className={styles.credit} />
          </div>
          <div className="split-copy">
            <h2 id="visit-title">Eja t’i shohësh nga afër</h2>
            <p>Na vizito në Pejë. Shiko koleksionin dhe pyet për modelin që të intereson.</p>
            <address className={styles.address}>
              <Icon name="pin" />
              <span>{store.address}<br />{store.city}</span>
            </address>
            <div className="split-actions">
              <AppLink className="btn btn-main" to="/kontakti/">Si të na gjesh</AppLink>
              <a className="btn btn-outline" href={store.map} target="_blank" rel="noopener">Hap hartën</a>
            </div>
          </div>
        </div>
      </section>
    </ScrollReveal>
  );
}
