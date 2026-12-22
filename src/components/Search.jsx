import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import AppLink, { NavigationContext } from "./AppLink";
import Icon from "./Icon";
import Media from "./Media";
import ProductPrice from "./ProductPrice";
import { useCatalog } from "../data/CatalogContext";
import { catalogUrl, productUrl } from "../data/store";
import { categoryPhoto } from "../lib/categoryImages";
import { pageForPath } from "../lib/routes";
import { plain, searchProducts, whatsapp } from "../lib/shop";
import styles from "./Search.module.css";

// The part of a name that matches what was typed, in bold.
function Match({ text, query }) {
  const word = plain(query).split(/\s+/)[0];
  // Accents are compared without their marks, letter by letter, so positions stay equal.
  const letters = [...text].map((letter) => plain(letter) || letter).join("");
  const at = word ? letters.indexOf(word) : -1;
  if (at < 0) return text;
  return <>{text.slice(0, at)}<mark>{text.slice(at, at + word.length)}</mark>{text.slice(at + word.length)}</>;
}

// The shop's one search field. Everywhere it offers products while typing; on the page
// with all products it filters that page instead.
export default function Search({ open, onOpen, onClose }) {
  const { products, categories, settings } = useCatalog();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const go = useContext(NavigationContext);
  const root = useRef(null);
  const input = useRef(null);
  const listing = pageForPath(location.pathname) === "catalog" && !params.has("produkt") && !params.has("kategoria");
  const [value, setValue] = useState(params.get("q") || "");

  // Leaving the results also empties the field.
  useEffect(() => {
    setValue(params.get("q") || "");
  }, [params, location.pathname]);
  useEffect(() => {
    if (location.hash === "#kerko") input.current?.focus({ preventScroll: true });
  }, [location.hash, location.key]);

  const found = useMemo(() => searchProducts(products, categories, value), [products, categories, value]);
  const typed = value.trim();
  const matching = typed
    ? categories.filter((category) => plain(category.name).includes(plain(typed)))
    : categories;
  const picks = useMemo(() => {
    // The featured product is often part of the collection as well; it is offered once.
    const ids = [...new Set([settings.featured_product_id, ...(settings.collection_product_ids || [])])];
    const chosen = ids.map((id) => products.find((product) => product.id === id)).filter(Boolean);
    return (chosen.length ? chosen : products).slice(0, 4);
  }, [products, settings]);
  const shown = typed ? found.slice(0, 5) : picks;
  const results = `/produktet/?q=${encodeURIComponent(typed)}`;

  function change(next) {
    setValue(next);
    if (!listing) return onOpen();
    const query = new URLSearchParams();
    if (next) query.set("q", next);
    if (next && params.get("rendit")) query.set("rendit", params.get("rendit"));
    setParams(query, { replace: true });
  }
  function submit(event) {
    event.preventDefault();
    if (typed && !listing) go(results);
    onClose();
    input.current?.blur();
  }
  function keydown(event) {
    if (event.key === "Escape" && open) {
      event.stopPropagation();
      // Back in the field first: focusing it opens the suggestions, and they have to close.
      input.current?.focus();
      onClose();
      return;
    }
    if (!open || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
    const stops = [input.current, ...root.current.querySelectorAll("[data-suggestions] a")];
    const next = stops.indexOf(document.activeElement) + (event.key === "ArrowDown" ? 1 : -1);
    event.preventDefault();
    stops[(next + stops.length) % stops.length]?.focus();
  }

  return (
    <form
      className={styles.search}
      role="search"
      ref={root}
      data-open={open || undefined}
      onSubmit={submit}
      onKeyDown={keydown}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onClose();
      }}
    >
      <div className={styles.field}>
        <label className="sr-only" htmlFor="catalog-search">Kërko produkte</label>
        <input
          ref={input}
          type="search"
          id="catalog-search"
          autoComplete="off"
          enterKeyHint="search"
          value={value}
          placeholder="Kërko produkte"
          onFocus={() => { if (!listing) onOpen(); }}
          onClick={() => { if (!listing) onOpen(); }}
          onChange={(event) => change(event.target.value)}
        />
        {value && (
          <button
            type="button"
            className={styles.clear}
            aria-label="Pastro kërkimin"
            onClick={() => { change(""); input.current?.focus(); }}
          >
            <Icon name="close" />
          </button>
        )}
        <button type="submit" className={styles.submit} aria-label="Kërko">
          <Icon name="search" />
        </button>
      </div>
      <div
        className={styles.panel}
        data-suggestions
        role="region"
        aria-label="Sugjerime kërkimi"
        aria-hidden={!open}
        inert={!open}
      >
        <p className="sr-only" role="status">{open && typed ? `${found.length} produkte të gjetura` : ""}</p>
        {matching.length > 0 && (
          <div className={styles.categories}>
            {matching.map((category) => (
              <AppLink key={category.id} to={catalogUrl(category.id)}>
                <span className={styles.chipPhoto}>{open && <Media src={categoryPhoto(category, products)} eager />}</span>
                {category.name}
              </AppLink>
            ))}
          </div>
        )}
        {shown.length > 0 && (
          <ul className={styles.products}>
            {shown.map((product) => (
              <li key={product.id}>
                <AppLink to={productUrl(product.id)}>
                  <span className={styles.photo}>
                    {open && <Media src={product.thumbnail || product.image} eager />}
                  </span>
                  <span className={styles.name}><Match text={product.name} query={typed} /></span>
                  <ProductPrice value={product.price} className={styles.price} />
                </AppLink>
              </li>
            ))}
          </ul>
        )}
        {typed && found.length > 0 && (
          <AppLink className={styles.all} to={results}>
            Shiko të gjitha rezultatet ({found.length}) <Icon name="arrow" />
          </AppLink>
        )}
        {typed && !found.length && (
          <div className={styles.none}>
            <p>Nuk e gjetëm “{typed}” në faqe. Jo të gjitha produktet e dyqanit janë këtu.</p>
            <a
              className="btn btn-main"
              href={whatsapp(`Përshëndetje ZIPO! A keni ${typed}?`)}
              target="_blank"
              rel="noopener"
            >
              <Icon name="message" /> Pyet në WhatsApp
            </a>
          </div>
        )}
      </div>
    </form>
  );
}
