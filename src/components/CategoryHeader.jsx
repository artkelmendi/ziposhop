import Media from "./Media";
import { useCatalog } from "../data/CatalogContext";
import { categoryBanners } from "../data/categoryBanners";
import { bannerSources, bannerSizes, categoryPhoto } from "../lib/categoryImages";
import { useProductLight } from "../lib/productLight";
import styles from "./CategoryHeader.module.css";

// The five original categories have wide photographs made for this place. Any other
// category shows its own photo, or its first product's, standing in that photo's colour.
export default function CategoryHeader({ category }) {
  const { products } = useCatalog();
  const banner = Object.hasOwn(categoryBanners, category.id) ? categoryBanners[category.id] : null;
  const image = banner?.image || categoryPhoto(category, products);
  const light = useProductLight();
  return (
    <div
      className={["catalog-top", styles.banner, banner ? styles.photographed : styles.plain].join(" ")}
      data-category={category.id}
      data-tone={banner?.tone || "light"}
      {...(banner ? {} : light.props)}
    >
      {image && (
        <div className={styles.backdrop} aria-hidden="true">
          <Media
            src={image}
            srcSet={banner ? bannerSources(banner) : undefined}
            sizes={banner ? bannerSizes : undefined}
            className={styles.photo}
            eager
            fetchPriority="high"
            onReady={banner ? undefined : light.onReady}
          />
        </div>
      )}
      <div className={styles.copy}>
        <h1>{category.name}</h1>
        {category.description && <p>{category.description}</p>}
      </div>
    </div>
  );
}
