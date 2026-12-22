import Media from "./Media";
import { store } from "../data/store";
import styles from "./StreetMap.module.css";

// A Pejë street-name plate hung over a tinted map of the shop's street.
export default function StreetMap({ alt, mapRef, photoClass = "", arriving = false, eager = false }) {
  return (
    <div className={[styles.map, arriving && styles.arriving].filter(Boolean).join(" ")} ref={mapRef}>
      <Media
        className={[styles.photo, photoClass].filter(Boolean).join(" ")}
        src="peje-map.webp"
        alt={alt}
        eager={eager}
      />
      <address className={styles.sign}>
        <span className={styles.signCity}>{store.city}</span>
        <span className={styles.signStreet}>{store.address}</span>
        <span className={styles.signShop}>ZIPO Mobil Shop</span>
      </address>
    </div>
  );
}

// The map data's licence asks for this credit wherever the map is shown.
export function MapCredit({ className }) {
  return (
    <small className={className}>
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
        © OpenStreetMap contributors
      </a>
    </small>
  );
}
