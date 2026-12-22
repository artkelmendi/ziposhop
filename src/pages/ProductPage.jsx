import { useEffect, useRef, useState } from "react";
import Accordion from "../components/Accordion";
import AppLink from "../components/AppLink";
import Breadcrumb from "../components/Breadcrumb";
import Icon from "../components/Icon";
import Media from "../components/Media";
import ProductCard from "../components/ProductCard";
import ProductLoading from "../components/ProductLoading";
import ProductPrice from "../components/ProductPrice";
import Rail from "../components/Rail";
import { useCatalog } from "../data/CatalogContext";
import { questions } from "../data/faq";
import { catalogUrl, store } from "../data/store";
import { productData, summary, usePageMeta } from "../lib/pageMeta";
import { useProductLight } from "../lib/productLight";
import { inquiry, reducedMotion } from "../lib/shop";
import { usePointerDepth } from "../lib/usePointerDepth";
import "./ProductPage.css";

const RELATED = 8;
// The questions that matter while someone is looking at one product.
const orderQuestions = ["porosia", "disponueshmeria", "te-perdorura"]
  .map((id) => questions.find((item) => item.id === id))
  .filter(Boolean);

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
  for (let round = 0; mixed.length < RELATED && [...groups.values()].some((group) => group[round]); round++)
    for (const group of groups.values()) if (group[round]) mixed.push(group[round]);
  return [...same, ...mixed].slice(0, RELATED);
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
    <div className="inquiry-bar" data-visible={visible} aria-hidden={!visible} inert={!visible}>
      <div className="inquiry-bar-copy">
        <span>{name}</span>
        <ProductPrice value={price} className="inquiry-bar-price" />
      </div>
      <a className="btn btn-main" href={href} target="_blank" rel="noopener">
        <Icon name="message" />
        Pyet
      </a>
    </div>
  );
}

// One photo, standing on its own colour.
function Slide({ photo, alt, current, first }) {
  const light = useProductLight();
  return (
    <div className="detail-slide" aria-hidden={!current || undefined} {...light.props}>
      <Media
        className="detail-photo"
        src={photo}
        alt={alt}
        eager={first}
        skeleton
        id={current ? "detail-image" : undefined}
        onReady={light.onReady}
      />
    </div>
  );
}

// Every colour or view is a photo in a row that swipes with a finger. The buttons and the
// colour names move the same row, so the photo and the choice always agree.
function Gallery({ product, photos, choice, onChoose }) {
  const stage = useRef(null);
  const row = useRef(null);
  const target = useRef(choice);
  usePointerDepth(stage);
  useEffect(() => {
    const node = row.current;
    if (target.current === choice) return;
    target.current = choice;
    node.scrollTo({ left: choice * node.clientWidth, behavior: reducedMotion() ? "instant" : "smooth" });
  }, [choice]);
  useEffect(() => {
    const node = row.current;
    let timer = 0;
    // The row has settled when no scroll arrives for a moment.
    const settle = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const at = Math.round(node.scrollLeft / node.clientWidth);
        if (at === target.current) return;
        target.current = at;
        onChoose(at);
      }, 90);
    };
    // Turning a phone or resizing the window keeps the chosen photo in place.
    const sizes = new ResizeObserver(() => {
      clearTimeout(timer);
      node.scrollTo({ left: target.current * node.clientWidth, behavior: "instant" });
    });
    sizes.observe(node);
    node.addEventListener("scroll", settle, { passive: true });
    return () => {
      clearTimeout(timer);
      sizes.disconnect();
      node.removeEventListener("scroll", settle);
    };
  }, [onChoose]);
  const several = photos.length > 1;
  return (
    <div className="detail-gallery" ref={stage}>
      <div className="detail-row" ref={row}>
        {photos.map((photo, index) => (
          <Slide
            key={photo.image + index}
            photo={photo.image}
            alt={product.name + (photo.name ? " — " + photo.name : "")}
            current={index === choice}
            first={index === 0}
          />
        ))}
      </div>
      {product.available === false && <span className="stock-badge detail-stock">Jo në dispozicion</span>}
      {several && (
        <>
          <button type="button" className="detail-step" data-side="back" aria-label="Fotoja e mëparshme" disabled={choice === 0} onClick={() => onChoose(choice - 1)}>
            <Icon name="chevronLeft" />
          </button>
          <button type="button" className="detail-step" data-side="next" aria-label="Fotoja tjetër" disabled={choice === photos.length - 1} onClick={() => onChoose(choice + 1)}>
            <Icon name="chevronRight" />
          </button>
          <span className="detail-count" aria-hidden="true">{choice + 1} / {photos.length}</span>
        </>
      )}
    </div>
  );
}

// Colours and views are both chosen from their own small photos.
function Choices({ product, photos, choice, onChoose }) {
  const label = product.finishes ? "Ngjyra" : "Pamja";
  return (
    <section className="detail-part">
      <h2>{label}{product.finishes && <>: <span>{photos[choice].name}</span></>}</h2>
      <div className="image-options" role="group" aria-label={label}>
        {photos.map((photo, index) => (
          <button
            type="button"
            className={product.finishes ? "option" : "view-option"}
            key={photo.name + index}
            aria-pressed={choice === index}
            aria-label={photo.name}
            title={photo.name}
            onClick={() => onChoose(index)}
          >
            <Media src={photo.thumbnail} />
          </button>
        ))}
      </div>
    </section>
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
      <Breadcrumb trail={[["Produktet", "/produktet/"]]} current="Produkti" />
      {loading ? <><h1 className="sr-only">Produkti</h1><ProductLoading detail /></> : <div className="empty-state">
        <h1>Produkti</h1>
        <p role="alert">{error}</p>
        <button className="btn btn-main" onClick={refresh}>Provo përsëri</button>
      </div>}
    </div>
  );
  if (!product)
    return (
      <div className="wrap catalog-main">
        <div className="empty-state">
          <h1>Modeli nuk u gjet.</h1>
          <p>Ndoshta është shitur ose hequr nga katalogu. Shfleto modelet e tjera.</p>
          <AppLink className="btn btn-main" to="/produktet/">Shfleto produktet</AppLink>
        </div>
      </div>
    );
  const options = product.finishes || product.views;
  const photos = options
    ? options.map((option, index) => ({
        name: option[0],
        image: option.at(-1),
        thumbnail: product.images?.[index]?.thumbnail || option.at(-1),
      }))
    : [{ name: "", image: product.image }];
  const name = product.name + (product.finishes ? " (" + options[choice][0] + ")" : "");
  const message = inquiry(product, name);
  const related = relatedProducts(products, product);
  return (
    <div className="wrap catalog-main" id="detail-view">
      <Breadcrumb
        trail={[["Produktet", "/produktet/"], ...(categoryName ? [[categoryName, catalogUrl(product.category)]] : [])]}
        current={product.name}
      />
      <article className="detail-layout">
        <Gallery product={product} photos={photos} choice={choice} onChoose={setChoice} />
        <div className="detail-copy">
          <h1 data-long={product.name.length > 24 || undefined}>{product.name}</h1>
          <ProductPrice value={product.price} className="detail-price" />
          {product.description && <p className="detail-intro">{product.description}</p>}
          {product.price == null && (
            <p className="availability-note">Pyet dyqanin për çmimin aktual.</p>
          )}
          {product.available === false && (
            <p className="availability-note">
              Për momentin i padisponueshëm. Pyet dyqanin për këtë model.
            </p>
          )}
          {photos.length > 1 && <Choices product={product} photos={photos} choice={choice} onChoose={setChoice} />}
          <section className="detail-part">
            <div className="detail-actions">
              <a className="btn btn-main" id="product-inquiry" ref={inquiryButton} href={message} target="_blank" rel="noopener">
                <Icon name="message" />
                Pyet në WhatsApp
              </a>
              <a className="btn btn-outline" href={store.phoneHref}>
                <Icon name="phone" />
                Telefono
              </a>
            </div>
            <AppLink className="detail-shop" to="/kontakti/">
              <Icon name="pin" />
              <span><b>Shihe në dyqan</b>{store.address}, Pejë</span>
              <Icon name="chevronRight" />
            </AppLink>
            <p className="detail-note">Dyqani konfirmon çmimin, ngjyrat dhe disponueshmërinë.</p>
          </section>
        </div>
      </article>
      <div className="section detail-more">
        {product.specs.length > 0 && (
          <section aria-labelledby="specs-title">
            <h2 className="section-title" id="specs-title">Detajet</h2>
            <dl className="detail-specs">
              {product.specs.map(([key, value]) => (
                <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          </section>
        )}
        <section aria-labelledby="questions-title">
          <div className="detail-more-heading">
            <h2 className="section-title" id="questions-title">Para se të porosisësh</h2>
            <AppLink className="text-link" to="/pyetje/" aria-label="Të gjitha pyetjet">Të gjitha</AppLink>
          </div>
          <Accordion items={orderQuestions} level="h3" />
        </section>
      </div>
      {related.length > 0 && (
        <section className="section related" aria-labelledby="related-title">
          <Rail
            title="Shiko edhe"
            titleId="related-title"
            link={<AppLink className="text-link" to="/produktet/">Të gjitha</AppLink>}
          >
            {related.map((item) => <ProductCard key={item.id} product={item} skeleton />)}
          </Rail>
        </section>
      )}
      <InquiryBar name={name} price={product.price} href={message} visible={barVisible} />
    </div>
  );
}
