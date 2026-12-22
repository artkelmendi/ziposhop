import Accordion from "../components/Accordion";
import AppLink from "../components/AppLink";
import Breadcrumb from "../components/Breadcrumb";
import Icon from "../components/Icon";
import Media from "../components/Media";
import { questions } from "../data/faq";
import { store } from "../data/store";
import styles from "./FaqPage.module.css";

export default function FaqPage() {
  return (
    <div className="wrap catalog-main">
      <Breadcrumb current="Pyetje të shpeshta" />
      <div className={styles.layout}>
        <div>
          <h1 className="page-title">Pyetje të shpeshta</h1>
          <p className="page-lead">Gjithçka që ju duhet të dini përpara se të zgjidhni.</p>
          <div className={styles.questions}><Accordion items={questions} /></div>
        </div>
        <aside className={styles.help} aria-labelledby="help-title">
          <h2 id="help-title">Keni një pyetje tjetër?</h2>
          <p>Ekipi ynë ju ndihmon të gjeni produktin që kërkoni.</p>
          <a className="btn btn-main" href={store.whatsapp} target="_blank" rel="noopener">
            <Icon name="message" /> Na shkruani në WhatsApp
          </a>
          <AppLink className="text-link" to="/kontakti/">Na vizitoni në Pejë <Icon name="arrow" /></AppLink>
          <span className={styles.phone} aria-hidden="true"><Media src="phone-air-blue.webp" /></span>
        </aside>
      </div>
    </div>
  );
}
