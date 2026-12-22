import { useRef } from "react";
import AppLink from "./AppLink";
import Media from "./Media";
import { formatPrice } from "./ProductPrice";
import { useCatalog } from "../data/CatalogContext";
import { catalogUrl } from "../data/store";
import { categoryPhoto } from "../lib/categoryImages";
import { useProductLight } from "../lib/productLight";
import { startingPrice } from "../lib/shop";
import { useArrival } from "../lib/useArrival";
import styles from "./CategoryRow.module.css";

function Category({ category, order, current }) {
  const { products } = useCatalog();
  const light = useProductLight();
  const photo = categoryPhoto(category, products);
  const price = startingPrice(products, category.id);
  return (
    <AppLink
      className={styles.category}
      to={catalogUrl(category.id)}
      aria-label={category.name}
      aria-current={current ? "page" : undefined}
      data-cut={light.props["data-cut"]}
      style={{ "--order": order, "--lift": light.props.style?.["--lift"] }}
    >
      <span className={styles.stage}>
        {photo && <Media className={styles.photo} src={photo} onReady={light.onReady} />}
      </span>
      <span className={styles.name}>{category.name}</span>
      {price != null && <span className={styles.price}>Duke filluar nga <b>{formatPrice(price)}</b></span>}
    </AppLink>
  );
}

// One product stands for each category, with the category's lowest price. The row takes
// any number of categories: up to eight share its width, more of them scroll sideways.
export default function CategoryRow({ className = "", ...props }) {
  const { categories } = useCatalog();
  const row = useRef(null);
  const arrival = useArrival(row);
  return (
    <div
      className={`${styles.row} ${className}`}
      ref={row}
      data-arrival={arrival}
      data-many={categories.length > 8 || undefined}
      style={{ "--count": categories.length }}
      {...props}
    >
      {categories.map((category, index) => <Category key={category.id} category={category} order={index} />)}
    </div>
  );
}
