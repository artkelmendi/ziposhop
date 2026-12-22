import { useRef, useState } from "react";
import AppLink from "./AppLink";
import Icon from "./Icon";
import Media from "./Media";
import ProductPrice from "./ProductPrice";
import ScrollReveal from "./ScrollReveal";
import { useCatalog } from "../data/CatalogContext";
import { productUrl } from "../data/store";
import { useProductLight } from "../lib/productLight";
import { inquiry } from "../lib/shop";
import { usePointerDepth } from "../lib/usePointerDepth";
import styles from "./FeaturedProduct.module.css";

export default function FeaturedProduct() {
  const { products, settings } = useCatalog();
  const product = products.find((item) => item.id === settings.featured_product_id);
  return product ? <Feature key={product.id} product={product} /> : null;
}

// The chosen product beside its own colour. Any product can be put in this place: the
// colour comes from its photo, and its other colours or views become small buttons.
function Feature({ product }) {
  const stage = useRef(null);
  const light = useProductLight();
  const [choice, setChoice] = useState(0);
  usePointerDepth(stage);
  const options = product.finishes || product.views;
  const image = options?.[choice]?.at(-1) || product.image;
  // The brand and the model are already part of the name.
  const specs = product.specs
    .filter(([label]) => !/^(marka|modeli)$/i.test(String(label).trim()))
    .slice(0, 3);
  return (
    <ScrollReveal>
      <section className="wrap section" id="produkti-i-kerkuar" aria-labelledby="featured-title">
        <div className={`split ${styles.feature}`}>
          <div className={`split-copy ${styles.copy}`}>
            <h2 id="featured-title">Produkti më i kërkuar</h2>
            <h3>{product.name}</h3>
            {product.description && <p>{product.description}</p>}
            {specs.length > 0 && (
              <dl className={styles.specs}>
                {specs.map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
            )}
            <ProductPrice value={product.price} className={styles.price} />
            <div className="split-actions">
              <AppLink className="btn btn-main" to={productUrl(product.id)}>Shiko produktin</AppLink>
              <a className="btn btn-outline" href={inquiry(product)} target="_blank" rel="noopener">
                <Icon name="message" /> Pyet në WhatsApp
              </a>
            </div>
          </div>
          <div className={styles.stage} ref={stage} {...light.props}>
            <AppLink className={styles.link} to={productUrl(product.id)} tabIndex={-1} aria-hidden="true">
              <span className="product-visual">
                <Media key={image} className={styles.photo} src={image} onReady={light.onReady} />
              </span>
            </AppLink>
            {options?.length > 1 && (
              <div className={styles.options} role="group" aria-label={product.finishes ? "Ngjyra" : "Pamja"}>
                {options.map((option, index) => (
                  <button
                    type="button"
                    key={option[0]}
                    aria-label={option[0]}
                    aria-pressed={index === choice}
                    onClick={() => setChoice(index)}
                  >
                    {product.finishes
                      ? <i style={{ background: option[1] }} />
                      : <Media src={product.images?.[index]?.thumbnail || option.at(-1)} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </ScrollReveal>
  );
}
