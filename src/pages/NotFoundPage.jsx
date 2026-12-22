import { useRef } from "react";
import AppLink from "../components/AppLink";
import Breadcrumb from "../components/Breadcrumb";
import Icon from "../components/Icon";
import Media from "../components/Media";
import { useCatalog } from "../data/CatalogContext";
import { catalogUrl, store } from "../data/store";
import { imageUrl } from "../lib/backend";
import { usePointerDepth } from "../lib/usePointerDepth";
import styles from "./NotFoundPage.module.css";

// "404" with a motorbike's headlight for the zero. The light comes on as the page opens.
function Headlight() {
  const scene = useRef(null);
  usePointerDepth(scene);
  return (
    <div className={styles.scene} ref={scene} aria-hidden="true">
      <Media
        className={styles.photo}
        src="category-motore.webp"
        srcSet={`${imageUrl("category-motore-mobile.webp")} 960w, ${imageUrl("category-motore.webp")} 3000w`}
        sizes="(max-width: 750px) 480px, 90vw"
        eager
      />
      <span className={styles.digit}>4</span>
      <span className={styles.digit}>4</span>
    </div>
  );
}

export default function NotFoundPage() {
  const { categories } = useCatalog();
  return (
    <div className="wrap catalog-main">
      <Breadcrumb current="Faqja nuk u gjet" />
      <section className={styles.notFound} aria-labelledby="not-found-title">
        <Headlight />
        <div className={styles.copy}>
          <h1 className="page-title" id="not-found-title">Kjo faqe nuk u gjet.</h1>
          <p className={styles.lead}>
            Lidhja mund të jetë e vjetër ose e shkruar gabim. Shfleto katalogun
            ose na shkruaj në WhatsApp për modelin që kërkon.
          </p>
        </div>
        <div className={styles.actions}>
          <AppLink className="btn btn-main" to="/produktet/">
            <Icon name="grid" />
            Shfleto produktet
          </AppLink>
          <a
            className="btn btn-outline"
            href={store.whatsapp}
            target="_blank"
            rel="noopener"
          >
            <Icon name="message" />
            Na shkruaj
          </a>
        </div>
        {categories.length > 0 && (
          <nav className={styles.shortcuts} aria-label="Kategoritë">
            {categories.map((category) => (
              <AppLink key={category.id} to={catalogUrl(category.id)}>
                {category.name}
              </AppLink>
            ))}
          </nav>
        )}
      </section>
    </div>
  );
}
