import { useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import Breadcrumb from "../components/Breadcrumb";
import { ActiveFilters, FilterFields, FilterSheet } from "../components/CatalogFilters";
import CategoryHeader from "../components/CategoryHeader";
import CategoryRow from "../components/CategoryRow";
import Icon from "../components/Icon";
import ProductCard from "../components/ProductCard";
import ProductLoading from "../components/ProductLoading";
import { useCatalog, useCategory } from "../data/CatalogContext";
import { summary, usePageMeta } from "../lib/pageMeta";
import { searchProducts, whatsapp } from "../lib/shop";
import { useCardMotion } from "../lib/useCardMotion";
import { useCatalogFilters } from "../lib/useCatalogFilters";
import { useMedia } from "../lib/useMedia";
import ProductPage from "./ProductPage";
import "./CatalogPage.css";

const PAGE_SIZE = 24;
// Products without a price stay last in both price orders.
function byPrice(direction) {
  return (a, b) => {
    const x = a.price ?? null;
    const y = b.price ?? null;
    if (x === null || y === null) return (x === null) - (y === null);
    return (Number(x) - Number(y)) * direction;
  };
}
const sortOptions = [
  ["", "Të rekomanduarat", null],
  ["cmimi", "Më të lirat", byPrice(1)],
  ["cmimi-zbrites", "Më të shtrenjtat", byPrice(-1)],
  ["emri", "Emri A–Z", (a, b) => a.name.localeCompare(b.name, "sq")],
];

function SortControl() {
  const [params, setParams] = useSearchParams();
  const value = sortOptions.some(([key]) => key === params.get("rendit")) ? params.get("rendit") : "";
  function change(event) {
    const next = new URLSearchParams(params);
    if (event.target.value) next.set("rendit", event.target.value);
    else next.delete("rendit");
    next.delete("faqja");
    setParams(next, { replace: true });
  }
  return (
    <label className="catalog-sort">
      <span className="sr-only">Rendit produktet</span>
      <select value={value} onChange={change}>
        {sortOptions.map(([key, label]) => (
          <option key={key} value={key}>{label}</option>
        ))}
      </select>
      <Icon name="chevronDown" />
    </label>
  );
}

function Pages({ page, count, onChange }) {
  return (
    <nav className="catalog-pagination" aria-label="Faqet e produkteve">
      <button className="btn btn-outline" disabled={page === 1} onClick={() => onChange(page - 1)}>
        <Icon name="chevronLeft" /> E mëparshme
      </button>
      <span aria-live="polite">Faqja {page} nga {count}</span>
      <button className="btn btn-outline" disabled={page === count} onClick={() => onChange(page + 1)}>
        Tjetra <Icon name="chevronRight" />
      </button>
    </nav>
  );
}

// `products` are all the products of this page, before any filter.
function CatalogResults({ products, category, query, onClearQuery }) {
  const { loading, error, refresh } = useCatalog();
  const [params, setParams] = useSearchParams();
  const grid = useRef(null);
  const narrow = useMedia("(max-width: 950px)");
  const filters = useCatalogFilters(products);
  const { results } = filters;

  const sorter = sortOptions.find(([key]) => key === params.get("rendit"))?.[2];
  const ordered = sorter ? [...results].sort(sorter) : results;
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const requestedPage = Number(params.get("faqja") || 1);
  const currentPage = Number.isSafeInteger(requestedPage)
    ? Math.min(pageCount, Math.max(1, requestedPage)) : 1;
  const visible = ordered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  useCardMotion(grid, visible.map((product) => product.id).join());
  // A category that only has one or two products shows them large instead of half a row.
  const few = category && products.length > 0 && products.length <= 2 ? products.length : undefined;

  function changePage(page) {
    const next = new URLSearchParams(params);
    if (page === 1) next.delete("faqja");
    else next.set("faqja", String(page));
    setParams(next);
    document.getElementById("category-results")?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="catalog-layout" id="category-results">
      {!narrow && (
        <aside className="catalog-aside" aria-label="Filtro produktet">
          <FilterFields filters={filters} category={category} />
        </aside>
      )}
      <div className="catalog-results">
        <div className="catalog-controls">
          <p className="catalog-status" role="status">
            {loading ? "Duke ngarkuar produktet…" : `${results.length} ${results.length === 1 ? "produkt" : "produkte"}`}
          </p>
          <div className="catalog-tools">
            {narrow && <FilterSheet filters={filters} category={category} count={results.length} />}
            {products.length > 1 && <SortControl />}
          </div>
        </div>
        <ActiveFilters filters={filters} />
        {loading ? <ProductLoading /> : error ? (
          <div className="empty-state">
            <p role="alert">{error}</p>
            <button className="btn btn-main" onClick={refresh}>Provo përsëri</button>
          </div>
        ) : visible.length ? (
          <div className="product-grid catalog-grid" id="product-grid" data-few={few} ref={grid}>
            {visible.map((product, i) => (
              <ProductCard
                key={product.id}
                product={product}
                order={Math.min(i, 8)}
                wide={Boolean(few)}
                showCategory={!category}
                skeleton
              />
            ))}
          </div>
        ) : filters.active.length ? (
          <div className="empty-state">
            <h2>Asnjë produkt me këta filtra.</h2>
            <p>Hiq një filtër ose shiko të gjitha produktet.</p>
            <button className="btn btn-main" onClick={filters.clear}>Pastro filtrat</button>
          </div>
        ) : query ? (
          <div className="empty-state">
            <h2>Asnjë produkt i gjetur.</h2>
            <p>Jo të gjitha produktet e dyqanit janë në faqe. Na shkruaj për modelin që kërkon.</p>
            <div className="empty-actions">
              <a className="btn btn-main" href={whatsapp(`Përshëndetje ZIPO! A keni ${query}?`)} target="_blank" rel="noopener">
                <Icon name="message" /> Pyet në WhatsApp
              </a>
              <button className="btn btn-outline" onClick={onClearQuery}>Hiqe kërkimin</button>
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <h2>Produktet po vijnë së shpejti.</h2>
            <p>Kontakto dyqanin për produktet në këtë kategori.</p>
            <a className="btn btn-main" href={whatsapp(`Përshëndetje ZIPO! Çfarë keni te ${category?.name || "produktet"}?`)} target="_blank" rel="noopener">
              <Icon name="message" /> Pyet në WhatsApp
            </a>
          </div>
        )}
        {pageCount > 1 && <Pages page={currentPage} count={pageCount} onChange={changePage} />}
        <p className="catalog-note">Dyqani konfirmon çmimin dhe disponueshmërinë e secilit model.</p>
      </div>
    </div>
  );
}

// Every product of the shop. The search field in the header filters this page.
function AllProducts() {
  const { categories, products } = useCatalog();
  const [params, setParams] = useSearchParams();
  const query = (params.get("q") || "").trim();
  const found = useMemo(
    () => (query ? searchProducts(products, categories, query) : products),
    [products, categories, query],
  );
  // Typing in the header while further down the page brings the first results into view.
  useEffect(() => {
    if (query) window.scrollTo({ top: 0, behavior: "instant" });
  }, [query]);
  return (
    <div className="wrap catalog-main">
      <Breadcrumb trail={query ? [["Produktet", "/produktet/"]] : []} current={query ? "Kërkimi" : "Produktet"} />
      <h1 className="page-title catalog-title">{query ? <>Rezultatet për “{query}”</> : "Të gjitha produktet"}</h1>
      {!query && <CategoryRow className="category-directory-grid" role="group" aria-label="Kategoritë e produkteve" />}
      <CatalogResults products={found} query={query} onClearQuery={() => setParams({}, { replace: true })} />
    </div>
  );
}

function CategoryProducts({ category }) {
  const { products } = useCatalog();
  const own = useMemo(() => products.filter((product) => product.category === category.id), [products, category.id]);
  usePageMeta({ description: summary(category.description) });
  return (
    <div className="wrap catalog-main">
      <Breadcrumb trail={[["Produktet", "/produktet/"]]} current={category.name} />
      <CategoryHeader category={category} />
      <CatalogResults products={own} category={category} />
    </div>
  );
}

export default function CatalogPage() {
  const { products } = useCatalog();
  const [params] = useSearchParams();
  const category = useCategory(!params.has("q") ? params.get("kategoria") : null);
  if (params.has("produkt")) {
    const id = params.get("produkt");
    return <ProductPage key={id} product={products.find(product => product.id === id)} />;
  }
  return category ? <CategoryProducts category={category} /> : <AllProducts />;
}
