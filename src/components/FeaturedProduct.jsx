import { useRef } from "react";
import AppLink from "./AppLink";
import Media from "./Media";
import ProductPrice from "./ProductPrice";
import RevealTitle from "./RevealTitle";
import { useCatalog } from "../data/CatalogContext";
import { productUrl } from "../data/store";
import { clamp01, useScrollFrame } from "../lib/useScrollFrame";
import styles from "./HomeHighlights.module.css";

export default function FeaturedProduct({ productId }) {
  const { products, settings } = useCatalog();
  productId ??= settings.featured_product_id;
  const product = products.find((item) => item.id === productId);
  // The section mounts only once the catalog has the product, so its scroll motion can attach.
  return product ? <Feature product={product} /> : null;
}

function Feature({ product }) {
  const feature = useRef(null);
  // The photo drifts against the scroll and levels out as it passes the middle of the screen.
  useScrollFrame(feature, (box, element) => {
    if (!box) {
      element.style.removeProperty("--drift");
      return;
    }
    const centre = clamp01((innerHeight - box.top) / (innerHeight + box.height)) * 2 - 1;
    element.style.setProperty("--drift", centre.toFixed(4));
  });
  return (
    <section
      className={"wrap " + styles.featureSection}
      aria-labelledby="featured-title"
      id="produkti-i-kerkuar"
    >
      <div className={styles.heading}>
        <RevealTitle id="featured-title">Produkti më i kërkuar</RevealTitle>
      </div>
      <div className={styles.feature} ref={feature}>
        <Media
          className={styles.photo}
          src={product.views?.[1]?.[1] || product.image}
          alt={product.name}
        />
        <div className={styles.featureCopy}>
          <h3>{product.name}</h3>
          <ProductPrice value={product.price} className="detail-price" />
          <p>{product.description}</p>
          <dl className={styles.specs}>
            {product.specs.slice(1).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <AppLink className="btn btn-dark" to={productUrl(product.id)}>
            Shiko produktin
          </AppLink>
        </div>
      </div>
    </section>
  );
}
