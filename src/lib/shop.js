import { productUrl, store } from "../data/store";

const plain = (value) => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
export { plain };

export const whatsapp = (text) => `${store.whatsapp}?text=${encodeURIComponent(text)}`;

// The message a visitor sends about one product, with the address of its page.
export function inquiry(product, name = product.name) {
  const address = new URL(import.meta.env.BASE_URL.replace(/\/$/, "") + productUrl(product.id), window.location.origin);
  return whatsapp(`Përshëndetje ZIPO! Më intereson ${name}. A është në dispozicion dhe sa kushton? ${address.href}`);
}

// The lowest price in a category, or null while none of its products has one.
export function startingPrice(products, category) {
  const prices = products
    .filter((product) => product.category === category && product.price != null && product.price !== "")
    .map((product) => Number(product.price));
  return prices.length ? Math.min(...prices) : null;
}

// Products that contain every word of the query, the ones that start with it first.
export function searchProducts(products, categories, query) {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const names = new Map(categories.map((category) => [category.id, category.name]));
  return products
    .map((product) => {
      const name = plain(product.name);
      const all = plain([product.name, names.get(product.category), product.description, product.specs.flat().join(" ")].join(" "));
      if (!words.every((word) => all.includes(word))) return null;
      const rank = name.startsWith(words[0]) ? 0 : words.every((word) => name.includes(word)) ? 1 : 2;
      return { product, rank };
    })
    .filter(Boolean)
    .sort((a, b) => a.rank - b.rank)
    .map((result) => result.product);
}

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
