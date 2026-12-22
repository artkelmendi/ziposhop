import { useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { formatPrice } from "../components/ProductPrice";

// Details that describe one single product and would only repeat its name as a filter.
const OWN_DETAIL = /^(modeli|ngjyra në foto)$/i;
const MOST_GROUPS = 5;
const inOrder = (a, b) => a.localeCompare(b, "sq", { numeric: true });
const priced = (product) => product.price != null && product.price !== "";
const key = (label, value) => `${label}: ${value}`;

function priceRange(products) {
  const prices = products.filter(priced).map((product) => Number(product.price));
  if (new Set(prices).size < 3) return null;
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const step = high - low > 200 ? 10 : 1;
  return { low: Math.floor(low / step) * step, high: Math.ceil(high / step) * step, step };
}

// Filters come from the products' own details: a detail that enough products share, with
// at least two different values, becomes a group. Nothing has to be set up for them.
function detailGroups(products) {
  const groups = new Map();
  for (const product of products)
    for (const [label, value] of product.specs) {
      const name = String(label).trim();
      if (!value || OWN_DETAIL.test(name)) continue;
      const values = groups.get(name) || new Map();
      values.set(value, (values.get(value) || 0) + 1);
      groups.set(name, values);
    }
  const enough = Math.max(2, Math.ceil(products.length * 0.3));
  return [...groups]
    .map(([label, values]) => ({
      label,
      values: [...values.keys()].sort(inOrder),
      size: [...values.values()].reduce((sum, count) => sum + count, 0),
    }))
    .filter((group) => group.values.length > 1 && group.size >= enough)
    .sort((a, b) => b.size - a.size)
    .slice(0, MOST_GROUPS);
}

// The chosen filters live in the address, so a filtered page can be shared and the back
// button returns to it.
export function useCatalogFilters(products) {
  const [params, setParams] = useSearchParams();
  const latest = useRef(params);
  latest.current = params;
  const shape = useMemo(() => ({
    range: priceRange(products),
    stock: new Set(products.map((product) => product.available === false)).size > 1,
    groups: detailGroups(products),
  }), [products]);

  const { range, stock, groups } = shape;
  const number = (name, fallback) => {
    const value = params.has(name) ? Number(params.get(name)) : NaN;
    return Number.isFinite(value) ? Math.min(range.high, Math.max(range.low, value)) : fallback;
  };
  const price = range && [number("nga", range.low), number("deri", range.high)];
  const priceChosen = Boolean(price) && (price[0] > range.low || price[1] < range.high);
  const inStock = stock && params.get("disponueshem") === "1";
  const known = new Set(groups.flatMap((group) => group.values.map((value) => key(group.label, value))));
  const details = params.getAll("filtro").filter((item) => known.has(item));

  // `skip` leaves one group out, to count what its other values would add.
  function matches(product, skip) {
    if (inStock && product.available === false) return false;
    if (priceChosen && !(priced(product) && product.price >= price[0] && product.price <= price[1])) return false;
    return groups.every((group) => {
      if (group.label === skip) return true;
      const wanted = group.values.filter((value) => details.includes(key(group.label, value)));
      return !wanted.length || product.specs.some(([label, value]) => String(label).trim() === group.label && wanted.includes(value));
    });
  }

  function change(update) {
    const next = new URLSearchParams(latest.current);
    update(next);
    next.delete("faqja");
    latest.current = next;
    setParams(next, { replace: true });
  }
  const setPrice = ([low, high]) => change((next) => {
    if (low > range.low) next.set("nga", low); else next.delete("nga");
    if (high < range.high) next.set("deri", high); else next.delete("deri");
  });
  const setInStock = (on) => change((next) => { if (on) next.set("disponueshem", "1"); else next.delete("disponueshem"); });
  const toggleDetail = (label, value) => change((next) => {
    const item = key(label, value);
    const now = next.getAll("filtro");
    next.delete("filtro");
    for (const other of now.includes(item) ? now.filter((one) => one !== item) : [...now, item]) next.append("filtro", other);
  });
  const clear = () => change((next) => ["nga", "deri", "disponueshem", "filtro"].forEach((name) => next.delete(name)));

  const active = [
    ...(priceChosen ? [{ name: `${formatPrice(price[0])} – ${formatPrice(price[1])}`, remove: () => setPrice([range.low, range.high]) }] : []),
    ...(inStock ? [{ name: "Në dispozicion", remove: () => setInStock(false) }] : []),
    ...details.map((item) => {
      const [label, ...value] = item.split(": ");
      return { name: item, remove: () => toggleDetail(label, value.join(": ")) };
    }),
  ];

  return {
    results: products.filter((product) => matches(product)),
    active,
    clear,
    range,
    price,
    setPrice,
    stock,
    inStock,
    setInStock,
    toggleDetail,
    groups: groups.map((group) => ({
      label: group.label,
      values: group.values.map((value) => ({
        value,
        checked: details.includes(key(group.label, value)),
        count: products.filter((product) => matches(product, group.label)
          && product.specs.some(([label, own]) => String(label).trim() === group.label && own === value)).length,
      })),
    })),
  };
}
