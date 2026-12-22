import { useEffect, useRef, useState } from "react";
import AppLink from "./AppLink";
import Icon from "./Icon";
import { formatPrice } from "./ProductPrice";
import { useCatalog } from "../data/CatalogContext";
import { catalogUrl } from "../data/store";
import styles from "./CatalogFilters.module.css";

function Group({ title, children, open = true }) {
  return (
    <details className={styles.group} open={open}>
      <summary><h2>{title}</h2><Icon name="chevronDown" /></summary>
      <div className={styles.body}>{children}</div>
    </details>
  );
}

function Categories({ current }) {
  const { categories, products } = useCatalog();
  const count = (id) => products.filter((product) => !id || product.category === id).length;
  return (
    <nav className={styles.categories} aria-label="Kategoritë">
      {[{ id: null, name: "Të gjitha" }, ...categories].map((category) => (
        <AppLink
          key={category.id || "all"}
          to={catalogUrl(category.id)}
          aria-current={(current?.id || null) === category.id ? "page" : undefined}
        >
          <span>{category.name}</span>
          <span className={styles.count}>{count(category.id)}</span>
        </AppLink>
      ))}
    </nav>
  );
}

// Two handles on one line. The products follow shortly after a handle moves.
function PriceRange({ range, price, onChange }) {
  const [value, setValue] = useState(price);
  const timer = useRef(0);
  useEffect(() => {
    clearTimeout(timer.current);
    setValue(price);
  }, [price[0], price[1]]);
  useEffect(() => () => clearTimeout(timer.current), []);
  function move(side, next) {
    const pair = side ? [value[0], Math.max(next, value[0] + range.step)] : [Math.min(next, value[1] - range.step), value[1]];
    setValue(pair);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(pair), 160);
  }
  const share = (amount) => (amount - range.low) / (range.high - range.low);
  return (
    <div className={styles.price} style={{ "--from": share(value[0]), "--to": share(value[1]) }}>
      <p><span>{formatPrice(value[0])}</span><span>{formatPrice(value[1])}</span></p>
      <div className={styles.line}>
        {["Çmimi më i ulët", "Çmimi më i lartë"].map((label, side) => (
          <input
            key={label}
            type="range"
            aria-label={label}
            aria-valuetext={formatPrice(value[side])}
            min={range.low}
            max={range.high}
            step={range.step}
            value={value[side]}
            onChange={(event) => move(side, Number(event.target.value))}
          />
        ))}
      </div>
    </div>
  );
}

export function FilterFields({ filters, category }) {
  return (
    <>
      <Group title="Kategoritë"><Categories current={category} /></Group>
      {filters.stock && (
        <label className={styles.switch}>
          <span>Vetëm në dispozicion</span>
          <input type="checkbox" role="switch" checked={filters.inStock} onChange={(event) => filters.setInStock(event.target.checked)} />
        </label>
      )}
      {filters.range && (
        <Group title="Çmimi">
          <PriceRange range={filters.range} price={filters.price} onChange={filters.setPrice} />
        </Group>
      )}
      {filters.groups.map((group) => (
        <Group title={group.label} key={group.label}>
          <div className={styles.values} role="group" aria-label={group.label}>
            {group.values.map(({ value, checked, count }) => (
              <label key={value} data-empty={(!count && !checked) || undefined}>
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={!count && !checked}
                  onChange={() => filters.toggleDetail(group.label, value)}
                />
                <span className={styles.box}><Icon name="check" /></span>
                <span>{value}</span>
                <span className={styles.count}>{count}</span>
              </label>
            ))}
          </div>
        </Group>
      ))}
    </>
  );
}

// What is chosen right now, each with a way to take it off again.
export function ActiveFilters({ filters }) {
  if (!filters.active.length) return null;
  return (
    <div className={styles.active} role="group" aria-label="Filtrat e zgjedhur">
      {filters.active.map(({ name, remove }) => (
        <button type="button" key={name} onClick={remove} aria-label={`Hiqe filtrin ${name}`}>
          {name}<Icon name="close" />
        </button>
      ))}
      <button type="button" className={styles.clear} onClick={filters.clear}>Pastro filtrat</button>
    </div>
  );
}

// On phones and tablets the filters come up from the bottom of the screen.
export function FilterSheet({ filters, category, count }) {
  const dialog = useRef(null);
  const close = () => dialog.current?.close();
  return (
    <>
      <button type="button" className={styles.opener} aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
        <Icon name="sliders" />Filtro
        {filters.active.length > 0 && <span className={styles.badge}>{filters.active.length}</span>}
      </button>
      <dialog
        ref={dialog}
        className={styles.sheet}
        aria-labelledby="filter-title"
        onClick={(event) => {
          // A click on the dark area around the sheet, or on another category, closes it.
          if (event.target === dialog.current || event.target.closest("a")) close();
        }}
      >
        <div className={styles.sheetHead}>
          <h2 id="filter-title">Filtro produktet</h2>
          <button type="button" aria-label="Mbyll filtrat" onClick={close}><Icon name="close" /></button>
        </div>
        <div className={styles.sheetBody}><FilterFields filters={filters} category={category} /></div>
        <div className={styles.sheetFoot}>
          {filters.active.length > 0 && <button type="button" className="btn btn-outline" onClick={filters.clear}>Pastro</button>}
          <button type="button" className="btn btn-main" onClick={close}>
            Shiko {count} {count === 1 ? "produkt" : "produkte"}
          </button>
        </div>
      </dialog>
    </>
  );
}
