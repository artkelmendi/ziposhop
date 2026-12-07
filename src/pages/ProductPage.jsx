import { useEffect, useState } from "react";
import AppLink from "../components/AppLink";
import Media from "../components/Media";
import ProductCard from "../components/ProductCard";
import ProductLoading from "../components/ProductLoading";
import ProductPrice from "../components/ProductPrice";
import Icon from "../components/Icon";
import { useCatalog } from "../data/CatalogContext";
import { catalogUrl, store } from "../data/store";
import { productData, summary, usePageMeta } from "../lib/pageMeta";

// Same category first, then the other categories in turn, so a lone scooter
// is followed by a varied selection instead of one family of phones.
function relatedProducts(products, product) {
  const others = products.filter((item) => item.id !== product.id);
  const same = others.filter((item) => item.category === product.category);
  const groups = new Map();
  for (const item of others)
    if (item.category !== product.category)
      groups.set(item.category, [...(groups.get(item.category) || []), item]);
  const mixed = [];
  for (let round = 0; mixed.length < 4 && [...groups.values()].some((group) => group[round]); round++)
    for (const group of groups.values()) if (group[round]) mixed.push(group[round]);
  return [...same, ...mixed].slice(0, 4);
}

// Keeps the inquiry within reach on phones once the main button scrolls away.
// The button is tracked through a callback ref because it only mounts once the catalog has loaded.
function useInquiryBar() {
  const [visible, setVisible] = useState(false);
  const [button, setButton] = useState(null);
  useEffect(() => {
    const footer = document.getElementById("footer");
    if (!button) return;
    const seen = new Map();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) seen.set(entry.target, entry.isIntersecting);
      setVisible(!seen.get(button) && !seen.get(footer));
    });
    observer.observe(button);
    if (footer) observer.observe(footer);
    return () => observer.disconnect();
  }, [button]);
  return [visible, setButton];
}

function InquiryBar({ name, price, href, visible }) {
  return (
    <div
      className="inquiry-bar"
      data-visible={visible}
      aria-hidden={!visible}
      inert={!visible}
    >
      <div className="inquiry-bar-copy">
        <span>{name}</span>
        <ProductPrice value={price} className="inquiry-bar-price" />
      </div>
      <a className="btn btn-dark" href={href} target="_blank" rel="noopener">
        <Icon name="message" />
        Pyet
      </a>
    </div>
  );
}

export default function ProductPage({ product }) {
  const { products, categories, loading, error, refresh } = useCatalog();
  const [choice, setChoice] = useState(0);
  const [barVisible, inquiryButton] = useInquiryBar();
  const categoryName = categories.find((category) => category.id === product?.category)?.name;
  usePageMeta({
    description: product ? summary(product.description) || product.name : "",
    structuredData: product ? productData(product, categoryName) : null,
  });
  if (!product && (loading || error)) return (
    <div className="wrap catalog-main">
      <nav className="breadcrumb" aria-label="Vendndodhja">
        <AppLink to="/">Ballina</AppLink><span>/</span>
        <AppLink to="/produktet/">Produktet</AppLink>
      </nav>
      <div className="catalog-top"><h1>Produkti</h1></div>
      {loading ? <ProductLoading detail /> : <div className="empty-state">
        <p role="alert">{error}</p>
        <button className="btn btn-dark" onClick={refresh}>Provo përsëri</button>
      </div>}
    </div>
  );
  if (!product)
    return (
      <div className="wrap catalog-main">
        <div className="empty-state">
          <h1>Modeli nuk u gjet.</h1>
          <p>Ndoshta është shitur ose hequr nga katalogu. Shfleto modelet e tjera.</p>
          <AppLink className="btn btn-dark" to="/produktet/">
            Hap katalogun
          </AppLink>
        </div>
      </div>
    );
  const options = product.finishes || product.views;
  const option = options?.[choice];
  const image = option?.at(-1) || product.image;
  const name = product.name + (product.finishes ? " (" + option[0] + ")" : "");
  const inquiry =
    store.whatsapp +
    "?text=" +
    encodeURIComponent(
      "Përshëndetje ZIPO! Më intereson " +
        name +
        ". A është në dispozicion dhe sa kushton? " +
        window.location.href,
    );
  const related = relatedProducts(products, product);
  return (
    <div className="wrap catalog-main" id="detail-view">
      <nav className="breadcrumb" aria-label="Vendndodhja">
        <AppLink to="/">Ballina</AppLink>
        <span>/</span>
        <AppLink to="/produktet/">Produktet</AppLink>
        {categoryName && (
          <>
            <span>/</span>
            <AppLink to={catalogUrl(product.category)}>{categoryName}</AppLink>
          </>
        )}
        <span>/</span>
        <span className="breadcrumb-current" aria-current="page">{product.name}</span>
      </nav>
      <article className="detail-layout">
        <div className="detail-gallery">
          <Media
            className="detail-photo"
            src={image}
            alt={product.name + (option ? " — " + option[0] : "")}
            eager
            skeleton
            id="detail-image"
          />
          {product.available === false && (
            <span className="stock-badge detail-stock">Jo në dispozicion</span>
          )}
        </div>
        <div className="detail-copy">
          <h1>{product.name}</h1>
          <p>{product.description}</p>
          <ProductPrice value={product.price} className="detail-price" />
          {product.price == null && (
            <p className="availability-note">Pyet dyqanin për çmimin aktual.</p>
          )}
          {product.available === false && (
            <p className="availability-note">
              Për momentin i padisponueshëm. Pyet dyqanin për këtë model.
            </p>
          )}
          {options && product.finishes && (
            <div className="image-options" role="group" aria-label="Ngjyra">
              {options.map((item, i) => (
                <button
                  className="option"
                  key={item[0]}
                  aria-pressed={choice === i}
                  onClick={() => setChoice(i)}
                >
                  <span className="swatch" style={{ background: item[1] }} />
                  {item[0]}
                </button>
              ))}
            </div>
          )}
          {options && !product.finishes && (
            <div className="image-options view-options" role="group" aria-label="Pamja">
              {options.map((item, i) => (
                <button
                  className="view-option"
                  key={item[0] + i}
                  aria-pressed={choice === i}
                  aria-label={item[0]}
                  title={item[0]}
                  onClick={() => setChoice(i)}
                >
                  <Media src={product.images?.[i]?.thumbnail || item.at(-1)} />
                </button>
              ))}
            </div>
          )}
          {product.specs.length > 0 && (
            <dl className="detail-specs">
              {product.specs.map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="detail-actions">
            <a
              className="btn btn-dark"
              id="product-inquiry"
              ref={inquiryButton}
              href={inquiry}
              target="_blank"
              rel="noopener"
            >
              <Icon name="message" />
              Pyet në WhatsApp
            </a>
            <a className="btn btn-outline" href={store.phoneHref}>
              <Icon name="phone" />
              Telefono
            </a>
          </div>
          <p className="catalog-note">
            Dyqani konfirmon çmimin, ngjyrat dhe disponueshmërinë. Na gjen në{" "}
            <AppLink to="/kontakti/">{store.address}, Pejë</AppLink>.
          </p>
        </div>
      </article>
      {related.length > 0 && (
        <section className="related">
          <div className="section-heading">
            <h2>Shiko edhe</h2>
            <AppLink className="section-link" to="/produktet/">
              Të gjitha produktet
            </AppLink>
          </div>
          <div className="product-grid">
            {related.map((item, i) => (
              <ProductCard key={item.id} product={item} order={i} skeleton />
            ))}
          </div>
        </section>
      )}
      <InquiryBar
        name={name}
        price={product.price}
        href={inquiry}
        visible={barVisible}
      />
    </div>
  );
}
