export const backendUrl = (import.meta.env.VITE_SUPABASE_URL || "").replace(
  /\/$/,
  "",
);
export const backendKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "";
export const backendConfigured = Boolean(backendUrl && backendKey);

export function imageUrl(src) {
  if (!src) return "";
  if (/^https:\/\//i.test(src) || src.startsWith("blob:")) return src;
  return import.meta.env.BASE_URL + "assets/" + src;
}

export function normalizeProduct(product) {
  const images = Array.isArray(product.images) ? product.images : [];
  return {
    ...product,
    specs: Array.isArray(product.specs) ? product.specs : [],
    views: product.finishes?.length
      ? product.views
      : images.length > 1
        ? images.map((image, i) => ["Pamja " + (i + 1), image.url])
        : product.views,
  };
}

const publicColumns = {
  categories: "id,name,description,image,artwork",
  products:
    "id,category,name,description,image,thumbnail,images,specs,views,finishes,price,available",
  settings: "featured_product_id,collection_product_ids",
};

export async function readCatalog(signal) {
  const headers = { apikey: backendKey };
  async function query(path) {
    const response = await fetch(backendUrl + "/rest/v1/" + path, {
      headers,
      signal,
    });
    if (!response.ok) throw new Error("Katalogu nuk u ngarkua. Provo përsëri.");
    return response.json();
  }
  // Request only the columns the storefront renders: a smaller payload, and internal
  // flags (drafts, demo markers, timestamps) never reach visitors' browsers.
  const [categories, products, settings] = await Promise.all([
    query(`categories?select=${publicColumns.categories}&order=sort_order.asc,name.asc`),
    query(`products?select=${publicColumns.products}&order=sort_order.asc,created_at.desc&limit=1000`),
    query(`homepage_settings?select=${publicColumns.settings}&id=eq.1`),
  ]);
  return {
    categories,
    products: products.map(normalizeProduct),
    settings: settings[0] || {},
  };
}
