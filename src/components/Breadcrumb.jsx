import { Fragment } from "react";
import AppLink from "./AppLink";
import Icon from "./Icon";

// `trail` lists the pages between the home page and this one as [name, address].
export default function Breadcrumb({ trail = [], current }) {
  return (
    <nav className="breadcrumb" aria-label="Vendndodhja" data-deep={trail.length > 1 || undefined}>
      <AppLink to="/" aria-label="Ballina"><Icon name="home" /></AppLink>
      {trail.map(([name, to]) => (
        <Fragment key={to}>
          <span className="breadcrumb-mark" aria-hidden="true"><Icon name="chevronRight" /></span>
          <AppLink to={to}>{name}</AppLink>
        </Fragment>
      ))}
      <span className="breadcrumb-mark" aria-hidden="true"><Icon name="chevronRight" /></span>
      <span className="breadcrumb-current" aria-current="page">{current}</span>
    </nav>
  );
}
