import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import AppLink from "./AppLink";
import Icon from "./Icon";
import Media from "./Media";
import ProductPrice from "./ProductPrice";
import { useCatalog } from "../data/CatalogContext";
import { categories as initialCategories } from "../data/catalog";
import { catalogUrl, productUrl } from "../data/store";
import { pageForPath } from "../lib/routes";
import { reducedMotion } from "../lib/shop";
import styles from "./CategoryNav.module.css";

const COLUMNS = 5;

// The category bar. With a mouse, resting on a category opens a panel with its products;
// phones get a rail that scrolls sideways. ArrowDown opens the panel from the keyboard.
export default function CategoryNav({ open, onOpen, onClose, onNavigate }) {
  const { categories, products, loading, error } = useCatalog();
  const location = useLocation();
  const root = useRef(null);
  const rail = useRef(null);
  const panel = useRef(null);
  const timer = useRef(0);
  const focusPanel = useRef(false);
  const [hovered, setHovered] = useState(null);
  const [subject, setSubject] = useState(null);
  const [direction, setDirection] = useState(1);
  const items = loading || error ? initialCategories : categories;
  const params = new URLSearchParams(location.search);
  const inCatalog = pageForPath(location.pathname) === "catalog";
  const selected = inCatalog && !params.has("q")
    ? params.get("kategoria") || products.find((product) => product.id === params.get("produkt"))?.category
    : null;
  const activeKey = selected || (inCatalog ? "" : null);
  const category = categories.find((item) => item.id === subject);
  const listed = products.filter((product) => product.category === subject);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    clearTimeout(timer.current);
    setHovered(null);
  }, [location.key]);

  // One light slides between the names: to the pointer, or back to the open category.
  useLayoutEffect(() => {
    const strip = rail.current;
    const place = () => {
      const key = hovered ?? activeKey;
      const link = key == null ? null : strip.querySelector(`[data-key="${CSS.escape(key)}"]`);
      strip.toggleAttribute("data-lit", Boolean(link));
      if (!link) return;
      strip.style.setProperty("--x", link.offsetLeft + "px");
      strip.style.setProperty("--w", link.offsetWidth);
    };
    place();
    const sizes = new ResizeObserver(place);
    sizes.observe(strip);
    return () => sizes.disconnect();
  }, [hovered, activeKey, items]);

  useEffect(() => {
    const active = rail.current?.querySelector('[aria-current="page"]');
    if (!active) return;
    const container = rail.current.getBoundingClientRect();
    const link = active.getBoundingClientRect();
    if (link.left < container.left || link.right > container.right) {
      // Only move the category rail; never move the page during a route entrance.
      rail.current.scrollTo({
        left: rail.current.scrollLeft + link.left - container.left - (container.width - link.width) / 2,
        behavior: reducedMotion() ? "instant" : "smooth",
      });
    }
  }, [selected, inCatalog, items]);

  function show(id) {
    const from = items.findIndex((item) => item.id === subject);
    const to = items.findIndex((item) => item.id === id);
    setDirection(open && from > to ? -1 : 1);
    setSubject(id);
    onOpen();
  }
  function point(event, id) {
    if (event.pointerType !== "mouse") return;
    setHovered(id);
    clearTimeout(timer.current);
    if (id && products.some((product) => product.category === id))
      timer.current = setTimeout(() => show(id), open ? 60 : 160);
    else if (open) timer.current = setTimeout(onClose, 160);
  }
  function leave(event) {
    if (event.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    setHovered(null);
    timer.current = setTimeout(onClose, 220);
  }
  function keydown(event, id) {
    if (event.key !== "ArrowDown" || !products.some((product) => product.category === id)) return;
    event.preventDefault();
    focusPanel.current = true;
    show(id);
  }
  useEffect(() => {
    if (!open || !focusPanel.current) return;
    focusPanel.current = false;
    panel.current.querySelector("a")?.focus();
  }, [open, subject]);
  function follow() {
    clearTimeout(timer.current);
    onNavigate();
  }

  return (
    <div
      className={styles.shell}
      ref={root}
      onPointerEnter={() => { if (open) clearTimeout(timer.current); }}
      onPointerLeave={leave}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        root.current.querySelector(`[data-key="${CSS.escape(subject)}"]`)?.focus();
      }}
    >
      <nav className={styles.nav} aria-label="Shfleto kategoritë">
        <div className={`wrap ${styles.inner}`}>
          <div className={styles.rail} ref={rail}>
            <span className={styles.light} aria-hidden="true" />
            <ul className={styles.links}>
              <li>
                <AppLink
                  className={styles.link}
                  data-key=""
                  to={catalogUrl()}
                  aria-current={inCatalog && !selected ? "page" : undefined}
                  onPointerOver={(event) => point(event, "")}
                  onClick={follow}
                >
                  Të gjitha
                </AppLink>
              </li>
              {items.map((item) => (
                <li key={item.id}>
                  <AppLink
                    className={styles.link}
                    data-key={item.id}
                    to={catalogUrl(item.id)}
                    aria-current={selected === item.id ? "page" : undefined}
                    onPointerOver={(event) => point(event, item.id)}
                    onKeyDown={(event) => keydown(event, item.id)}
                    onClick={follow}
                  >
                    {item.name}
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.pages}>
            <AppLink to="/pyetje/" onClick={follow}><Icon name="help" />Pyetje të shpeshta</AppLink>
            <AppLink to="/kontakti/" onClick={follow}><Icon name="pin" />Kontakti</AppLink>
          </div>
        </div>
      </nav>
      <div className={styles.panel} ref={panel} data-open={open} aria-hidden={!open} inert={!open}>
        {category && (
          <div className={`wrap ${styles.sheet}`} key={category.id} style={{ "--from": direction }}>
            <div className={styles.about}>
              <h2>{category.name}</h2>
              {category.description && <p>{category.description}</p>}
              <AppLink className="text-link" to={catalogUrl(category.id)} onClick={follow}>
                Shiko të gjitha ({listed.length}) <Icon name="arrow" />
              </AppLink>
            </div>
            <ul className={styles.products}>
              {listed.slice(0, COLUMNS).map((product) => (
                <li key={product.id}>
                  <AppLink to={productUrl(product.id)} onClick={follow}>
                    <Media className={styles.photo} src={product.thumbnail || product.image} eager />
                    <span className={styles.name}>{product.name}</span>
                    <ProductPrice value={product.price} className={styles.price} />
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
