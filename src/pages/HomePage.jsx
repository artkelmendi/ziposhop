import HeroSlider from "../components/HeroSlider";
import CategoryRow from "../components/CategoryRow";
import Collection from "../components/Collection";
import FeaturedProduct from "../components/FeaturedProduct";
import CategoryRail, { useFullCategories } from "../components/CategoryRails";
import ServicesSection from "../components/ServicesSection";
import CloseUp from "../components/CloseUp";
import VisitShop from "../components/VisitShop";
import Connect from "../components/Connect";
import ScrollReveal from "../components/ScrollReveal";
import AppLink from "../components/AppLink";
import Icon from "../components/Icon";
import { useCatalog } from "../data/CatalogContext";

// Rows of products appear by themselves once a category has enough of them, and take
// turns with the larger sections so that two rows never follow each other.
export default function HomePage() {
  const { loading, error, refresh } = useCatalog();
  const [first, second, ...rest] = useFullCategories();
  return (
    <>
      <HeroSlider />
      <section className="wrap section" id="kategorite" aria-labelledby="categories-title">
        <div className="section-heading">
          <h2 id="categories-title">Eksploro kategoritë</h2>
          <AppLink className="text-link" to="/produktet/" aria-label="Të gjitha produktet">
            <span>Të gjitha<span className="long-word"> produktet</span></span> <Icon name="arrow" />
          </AppLink>
        </div>
        {error && (
          <div role="alert">
            <p>{error}</p>
            <button className="btn btn-outline" onClick={refresh}>Provo përsëri</button>
          </div>
        )}
        <CategoryRow />
      </section>
      <ScrollReveal ready={!loading}>
        <Collection />
      </ScrollReveal>
      <FeaturedProduct />
      {first && <CategoryRail group={first} />}
      <ServicesSection />
      {second && <CategoryRail group={second} />}
      <CloseUp />
      {rest.map((group) => <CategoryRail key={group.category.id} group={group} />)}
      <VisitShop />
      <Connect />
    </>
  );
}
