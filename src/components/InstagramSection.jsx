import { Fragment, useRef } from "react";
import Icon from "./Icon";
import RevealTitle from "./RevealTitle";
import { store } from "../data/store";
import { useScrollFrame } from "../lib/useScrollFrame";
import styles from "./InstagramSection.module.css";

const handle = "@mobilshopzipo";

// A giant handle drifts across the page (pushed further by scrolling), with a
// rotating badge that is the actual link. Reduced motion keeps both still.
export default function InstagramSection() {
  const band = useRef(null);
  useScrollFrame(band, (box, element) => {
    if (!box) return element.style.removeProperty("--shift");
    element.style.setProperty("--shift", ((innerHeight - box.top) * 0.35).toFixed(1) + "px");
  });
  const run = (copy) => (
    <span className={styles.run} key={copy}>
      {[0, 1, 2].map((index) => (
        <Fragment key={index}>
          <span className={index % 2 ? styles.outline : undefined}>{handle}</span>
          <span className={styles.glyph}><Icon name="instagram" /></span>
        </Fragment>
      ))}
    </span>
  );
  return (
    <section className={styles.section} id="instagram" aria-labelledby="instagram-title">
      <div className={"wrap " + styles.intro}>
        <RevealTitle id="instagram-title">Na ndiq në Instagram</RevealTitle>
        <p>Shiko më shumë produkte dhe na ndiq te {handle}.</p>
      </div>
      <div className={styles.band} ref={band}>
        <div className={styles.marquee} aria-hidden="true">
          <div className={styles.track}>{[0, 1].map(run)}</div>
        </div>
        <a
          className={styles.badge}
          href={store.instagram}
          target="_blank"
          rel="noopener"
          aria-label="Vizito Instagramin tonë"
        >
          <svg className={styles.ring} viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <path id="instagram-ring" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0" />
            </defs>
            <text textLength="280" lengthAdjust="spacing">
              <textPath href="#instagram-ring">NA NDIQ NË INSTAGRAM · {handle.toUpperCase()} · </textPath>
            </text>
          </svg>
          <span className={styles.badgeIcon}><Icon name="instagram" /></span>
        </a>
      </div>
    </section>
  );
}
