import { useEffect } from "react";
import { imageUrl } from "./backend";

// Route-specific description and structured data. Search engines that render
// JavaScript (Google) read these; the static HTML keeps sensible defaults.
export function usePageMeta({ description, structuredData }) {
  const data = structuredData ? JSON.stringify(structuredData) : "";
  useEffect(() => {
    const meta = document.querySelector('meta[name="description"]');
    const previous = meta?.getAttribute("content");
    if (meta && description) meta.setAttribute("content", description);
    let script = null;
    if (data) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.textContent = data.replace(/</g, "\\u003c");
      document.head.append(script);
    }
    return () => {
      if (meta && previous != null) meta.setAttribute("content", previous);
      script?.remove();
    };
  }, [description, data]);
}

export function summary(text, length = 160) {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  return clean.length > length ? clean.slice(0, length - 1).replace(/\s+\S*$/, "") + "…" : clean;
}

const absolute = (src) => new URL(imageUrl(src), window.location.origin).href;

export function productData(product, categoryName) {
  const brand = product.specs.find(([key]) => /^marka$/i.test(key))?.[1];
  const images = [
    ...new Set(
      [product.image, ...(product.images || []).map((image) => image.url)].filter(Boolean),
    ),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: summary(product.description, 500) || undefined,
    image: images.map(absolute),
    category: categoryName || undefined,
    brand: brand ? { "@type": "Brand", name: brand } : undefined,
    offers:
      product.price == null || product.price === ""
        ? undefined
        : {
            "@type": "Offer",
            price: Number(product.price).toFixed(2),
            priceCurrency: "EUR",
            availability:
              product.available === false
                ? "https://schema.org/OutOfStock"
                : "https://schema.org/InStock",
            url: window.location.href,
            seller: { "@type": "Organization", name: "ZIPO Mobil Shop" },
          },
  };
}
