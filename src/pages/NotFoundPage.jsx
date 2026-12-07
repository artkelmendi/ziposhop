import AppLink from "../components/AppLink";
import Icon from "../components/Icon";
import { useCatalog } from "../data/CatalogContext";
import { catalogUrl, store } from "../data/store";
import styles from "./NotFoundPage.module.css";

export default function NotFoundPage() {
  const { categories } = useCatalog();
  return (
    <div className="wrap catalog-main">
      <nav className="breadcrumb" aria-label="Vendndodhja">
        <AppLink to="/">Ballina</AppLink>
        <span>/</span>Faqja nuk u gjet
      </nav>
      <section className={styles.notFound} aria-labelledby="not-found-title">
        <p className={styles.code} aria-hidden="true">404</p>
        <h1 id="not-found-title">Kjo faqe nuk u gjet.</h1>
        <p className={styles.lead}>
          Lidhja mund të jetë e vjetër ose e shkruar gabim. Shfleto katalogun
          ose na shkruaj në WhatsApp për modelin që kërkon.
        </p>
        <div className={styles.actions}>
          <AppLink className="btn btn-dark" to="/produktet/">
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
