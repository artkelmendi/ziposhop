import Hero from "../components/Hero";
import StudioHero from "../components/StudioHero";
import { useSearchParams } from "react-router-dom";
import Collection from "../components/Collection";
import FeaturedProduct from "../components/FeaturedProduct";
import ServicesSection from "../components/ServicesSection";
import InstagramSection from "../components/InstagramSection";
import VisitShop from "../components/VisitShop";
import CloseUp from "../components/CloseUp";
import ScrollReveal from "../components/ScrollReveal";
import RevealTitle from "../components/RevealTitle";
import AppLink from "../components/AppLink";
import CategoryCard from "../components/CategoryCard";
import Icon from "../components/Icon";
import { useCatalog } from "../data/CatalogContext";
export default function HomePage() {
  const { categories, loading, error, refresh } = useCatalog();
  const [params] = useSearchParams();
  const classic = params.get("hero") === "classic";
  return (
    <>
      {classic ? <Hero /> : <StudioHero />}
      <section
        className="wrap categories-section"
        id="kategorite"
        aria-labelledby="categories-title"
      >
        <div className="section-heading">
          <RevealTitle id="categories-title">Eksploro kategoritë</RevealTitle>
          <AppLink
            className="section-link"
            to="/produktet/"
            aria-label="Të gjitha produktet"
          >
            <span>
              Të gjitha<span className="long-link-label"> produktet</span>
            </span>
            <Icon name="grid" />
          </AppLink>
        </div>
        {error && <div role="alert"><p>{error}</p><button className="btn btn-outline" onClick={refresh}>Provo përsëri</button></div>}
        <ScrollReveal className="category-grid" ready={!loading}>
          {categories.map((cat, i) => (
            <CategoryCard key={cat.id} category={cat} compact order={i} />
          ))}
        </ScrollReveal>
      </section>
      <ScrollReveal ready={!loading}>
        <Collection />
      </ScrollReveal>
      <ScrollReveal ready={!loading}>
        <FeaturedProduct />
      </ScrollReveal>
      <ServicesSection />
      <VisitShop />
      <CloseUp />
      <ScrollReveal>
        <InstagramSection />
      </ScrollReveal>
    </>
  );
}
