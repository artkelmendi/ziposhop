import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import AppLink from "./AppLink";
import Brand from "./Brand";
import CategoryNav from "./CategoryNav";
import Icon from "./Icon";
import InfoLine from "./InfoLine";
import Media from "./Media";
import Search from "./Search";
import styles from "./Header.module.css";
import { useCatalog } from "../data/CatalogContext";
import { catalogUrl, store } from "../data/store";
import { categoryPhoto } from "../lib/categoryImages";
import { pageForPath } from "../lib/routes";

const links = [
  { to: "/", label: "Ballina", page: "home", icon: "home" },
  { to: "/produktet/", label: "Produktet", page: "catalog", icon: "grid" },
  { to: "/pyetje/", label: "Pyetje të shpeshta", page: "faq", icon: "help" },
  { to: "/kontakti/", label: "Kontakti", page: "contact", icon: "pin" },
];

export default function Header({ loading }) {
  const location = useLocation();
  const { categories, products } = useCatalog();
  // Only one layer hangs from the header at a time: "menu", "search" or "category".
  const [layer, setLayer] = useState(null);
  const header = useRef(null);
  const toggle = useRef(null);
  const open = layer === "menu";
  const current = pageForPath(location.pathname);

  useEffect(() => {
    setLayer(null);
  }, [location]);
  useEffect(() => {
    function closeOutside(event) {
      if (!header.current?.contains(event.target)) setLayer(null);
    }
    function escape(event) {
      if (event.key !== "Escape") return;
      if (toggle.current?.getAttribute("aria-expanded") === "true") toggle.current.focus();
      setLayer(null);
    }
    const desktop = matchMedia("(min-width:751px)");
    const resize = () => setLayer(null);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", escape);
    desktop.addEventListener("change", resize);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", escape);
      desktop.removeEventListener("change", resize);
    };
  }, []);

  return (
    <header className={styles.header} ref={header} data-loading={loading || undefined} data-layer={layer || undefined}>
      <InfoLine />
      <div className={styles.row}>
        <div className={`wrap ${styles.inner}`}>
          <Brand />
          <Search
            open={layer === "search"}
            onOpen={() => setLayer("search")}
            onClose={() => setLayer((value) => (value === "search" ? null : value))}
          />
          <div className={styles.tools}>
            <a className={styles.phone} href={store.phoneHref}>
              <Icon name="phone" />
              <span>{store.phone}</span>
            </a>
            <a className={`btn btn-main ${styles.whatsapp}`} href={store.whatsapp} target="_blank" rel="noopener">
              <Icon name="message" />
              WhatsApp
            </a>
            <button
              ref={toggle}
              type="button"
              className={styles.toggle}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Mbyll menunë" : "Hap menunë"}
              onClick={() => setLayer(open ? null : "menu")}
            >
              <span className={styles.toggleGlyph} aria-hidden="true"><span /><span /></span>
            </button>
          </div>
        </div>
      </div>
      <CategoryNav
        open={layer === "category"}
        onOpen={() => setLayer("category")}
        onClose={() => setLayer((value) => (value === "category" ? null : value))}
        onNavigate={() => setLayer(null)}
      />
      <nav
        id="mobile-nav"
        className={styles.mobileNav}
        aria-label="Navigimi në telefon"
        data-open={open}
        aria-hidden={!open}
        inert={!open}
      >
        <ul className={styles.mobileCategories}>
          {categories.map((category, index) => (
            <li key={category.id} style={{ "--nav-order": index }}>
              <AppLink to={catalogUrl(category.id)}>
                <span className={styles.mobilePhoto}>
                  {open && <Media src={categoryPhoto(category, products)} eager />}
                </span>
                {category.name}
              </AppLink>
            </li>
          ))}
        </ul>
        {links.map((link, index) => (
          <AppLink
            key={link.page}
            to={link.to}
            className={styles.mobileLink}
            aria-current={current === link.page ? "page" : undefined}
            style={{ "--nav-order": categories.length + index }}
            onClick={() => setLayer(null)}
          >
            <Icon name={link.icon} />
            {link.label}
          </AppLink>
        ))}
        <a
          className={`btn btn-main ${styles.mobileWhatsapp}`}
          href={store.whatsapp}
          target="_blank"
          rel="noopener"
        >
          <Icon name="message" />
          Na shkruaj në WhatsApp
        </a>
      </nav>
      <div className={styles.shade} aria-hidden="true" onPointerDown={() => setLayer(null)} />
    </header>
  );
}
