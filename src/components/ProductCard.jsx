import { useState } from "react";
import AppLink from "./AppLink";
import Icon from "./Icon";
import Media from "./Media";
import ProductPrice from "./ProductPrice";
import { useCatalog } from "../data/CatalogContext";
import { productUrl } from "../data/store";
import { useProductLight } from "../lib/productLight";
import { inquiry } from "../lib/shop";

// Another photo of the same product: its second colour or its second view.
const secondPhoto = (product) => {
  const photo = (product.finishes || product.views)?.[1]?.at(-1);
  return photo && photo !== product.image ? photo : null;
};

// `wide` is for a category with one or two products: the card fills the row and carries
// the description. `ask` adds the button that asks about the product in WhatsApp.
export default function ProductCard({
  product,
  wide = false,
  ask = true,
  duplicate = false,
  eager = false,
  order = 0,
  skeleton = false,
  showCategory = false,
}) {
  const { categories } = useCatalog();
  const light = useProductLight();
  const [visited, setVisited] = useState(false);
  const unavailable = product.available === false;
  const second = secondPhoto(product);
  return (
    <article
      className={"product-card" + (wide ? " product-wide" : "")}
      aria-hidden={duplicate || undefined}
      data-product={product.id}
      data-unavailable={unavailable || undefined}
      data-second={(visited && second) ? "" : undefined}
      data-cut={light.props["data-cut"]}
      style={{ "--entrance-order": order }}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setVisited(true); }}
    >
      <AppLink className="product-link" to={productUrl(product.id)} tabIndex={duplicate ? -1 : undefined}>
        <span className="product-photo">
          <Media
            className="product-visual"
            src={wide ? product.image : product.thumbnail || product.image}
            eager={eager}
            skeleton={skeleton}
            onReady={light.onReady}
          />
          {visited && second && <Media className="product-visual product-second" src={second} eager />}
          {unavailable && <span className="stock-badge">Jo në dispozicion</span>}
        </span>
        <span className="product-copy">
          {showCategory && (
            <span className="product-label">
              {categories.find((category) => category.id === product.category)?.name}
            </span>
          )}
          <h3>{product.name}</h3>
          {wide && product.description && <span className="product-intro">{product.description}</span>}
          {product.price == null || product.price === ""
            ? <p className="product-price product-unpriced">Pyet për çmimin</p>
            : <ProductPrice value={product.price} />}
        </span>
      </AppLink>
      {ask && (
        <a
          className="product-ask"
          href={inquiry(product)}
          target="_blank"
          rel="noopener"
          aria-label={`Pyet në WhatsApp për ${product.name}`}
        >
          <Icon name="message" />
          <span aria-hidden="true"><b>Pyet</b></span>
        </a>
      )}
    </article>
  );
}
