import AppLink from "./AppLink";
import ProductCard from "./ProductCard";
import Rail from "./Rail";
import ScrollReveal from "./ScrollReveal";
import { useCatalog } from "../data/CatalogContext";
import { catalogUrl } from "../data/store";

const ENOUGH = 4;
const MOST = 12;

// Categories with enough products to fill a row, the fullest first.
export function useFullCategories() {
  const { categories, products } = useCatalog();
  return categories
    .map((category) => ({ category, products: products.filter((product) => product.category === category.id) }))
    .filter((group) => group.products.length >= ENOUGH)
    .sort((a, b) => b.products.length - a.products.length);
}

export default function CategoryRail({ group }) {
  const { category, products } = group;
  const id = `rail-${category.id}`;
  return (
    <ScrollReveal>
      <section className="wrap section" aria-labelledby={id}>
        <Rail
          title={category.name}
          titleId={id}
          link={<AppLink className="text-link" to={catalogUrl(category.id)} aria-label={`Të gjitha: ${category.name}`}>Shiko të gjitha</AppLink>}
        >
          {products.slice(0, MOST).map((product) => <ProductCard key={product.id} product={product} />)}
        </Rail>
      </section>
    </ScrollReveal>
  );
}
