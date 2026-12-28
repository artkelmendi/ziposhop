import { useEffect } from "react";
import Icon from "../components/Icon";
import { store } from "../data/store";
import { letters } from "../data/wordmark";
import styles from "./ClosedPage.module.css";
import DevartLine from "../components/DevartLine";

// Shown on every address while the shop is switched off (data/siteStatus.js).
// The shop's sign is lit when the page opens, then goes out letter by letter.
export default function ClosedPage() {
  useEffect(() => {
    document.title = "Faqja është përkohësisht e mbyllur — ZIPO Mobil Shop";
  }, []);
  return (
    <main className={"wrap " + styles.closed}>
      <svg className={styles.sign} viewBox="36 0 2240 760" role="img" aria-label="ZIPO Mobil Shop">
        <g transform="translate(0 740) skewX(-9) scale(1 -1)">
          {letters.map(([offset, path], order) => (
            <path
              className={styles.letter}
              d={path}
              transform={`translate(${offset} 0)`}
              style={{ "--letter-order": order }}
              key={offset}
            />
          ))}
        </g>
      </svg>
      <div className={styles.copy}>
        <h1>Faqja është përkohësisht e mbyllur.</h1>
        <div>
          <p>Kthehemi së shpejti. Deri atëherë, për produkte dhe çmime na shkruaj në WhatsApp.</p>
          <div className={styles.actions}>
            <a className="btn btn-main" href={store.whatsapp} target="_blank" rel="noopener">
              <Icon name="message" /> Na shkruaj në WhatsApp
            </a>
            <a className="btn btn-outline" href={store.instagram} target="_blank" rel="noopener">
              <Icon name="instagram" /> Instagram
            </a>
          </div>
        </div>
      </div>
      <address className={styles.shop}>
        <a href={store.map} target="_blank" rel="noopener">{store.address}, {store.city}</a>
        <a href={store.phoneHref}>{store.phone}</a>
      </address>
      <div style={{ paddingBlock: "18px 24px", fontSize: 14 }}><DevartLine heart="#00718f" dot="#2f6fe4" /></div>
    </main>
  );
}
