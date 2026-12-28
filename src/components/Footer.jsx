import AppLink from "./AppLink";
import Brand from "./Brand";
import Icon from "./Icon";
import { store, catalogUrl } from "../data/store";
import { useCatalog } from "../data/CatalogContext";
import { reducedMotion } from "../lib/shop";
import { usePrivacy } from "./PrivacyConsent";
import styles from "./Footer.module.css";
import DevartLine from "./DevartLine";

export default function Footer() {
  const { categories } = useCatalog();
  const { showSettings } = usePrivacy();
  function backToTop() {
    document.getElementById("kryesore")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reducedMotion() ? "instant" : "smooth" });
  }
  return (
    <footer className={styles.footer} id="footer">
      <div className={"wrap " + styles.content}>
        <div className={styles.shop}>
          <Brand />
          <a className={styles.social} href={store.instagram} target="_blank" rel="noopener">
            <Icon name="instagram" />@mobilshopzipo
          </a>
        </div>
        <nav className={styles.links} aria-label="Eksploro dyqanin">
          <h2>Produktet</h2>
          <div className={styles.categories}>
            <AppLink to="/produktet/">Të gjitha produktet</AppLink>
            {categories.map((category) => (
              <AppLink key={category.id} to={catalogUrl(category.id)}>{category.name}</AppLink>
            ))}
          </div>
        </nav>
        <nav className={styles.links} aria-label="Informacion">
          <h2>Informacion</h2>
          <AppLink to="/pyetje/">Pyetje të shpeshta</AppLink>
          <AppLink to="/kontakti/">Kontakti</AppLink>
          <AppLink to="/privatesia/">Privatësia</AppLink>
          <button type="button" onClick={showSettings}>Cilësimet e cookies</button>
        </nav>
        <div className={styles.links}>
          <h2>Na gjen në Pejë</h2>
          <a href={store.map} target="_blank" rel="noopener">
            <address>{store.address}<br />{store.city}</address>
          </a>
          <a className={styles.phone} href={store.phoneHref}>{store.phone}</a>
          <a className={styles.whatsapp} href={store.whatsapp} target="_blank" rel="noopener">
            <Icon name="message" />Na shkruaj në WhatsApp
          </a>
        </div>
      </div>
      <div className={"wrap " + styles.bottom}>
        <span>© {new Date().getFullYear()} ZIPO Mobil Shop</span>
        <button className={styles.backToTop} type="button" onClick={backToTop}>
          Kthehu lart<Icon name="arrow" />
        </button>
      </div>
      <div className="wrap" style={{ paddingBottom: 24, fontSize: 14 }}><DevartLine heart="#00718f" dot="#2f6fe4" /></div>
    </footer>
  );
}
