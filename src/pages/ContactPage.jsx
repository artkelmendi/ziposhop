import Breadcrumb from "../components/Breadcrumb";
import Icon from "../components/Icon";
import StreetMap, { MapCredit } from "../components/StreetMap";
import { store } from "../data/store";
import styles from "./ContactPage.module.css";

const ways = [
  { icon: "pin", name: "Dyqani", value: <>{store.address}<br />{store.city}</>, href: store.map },
  { icon: "phone", name: "Telefoni", value: store.phone, href: store.phoneHref },
  { icon: "instagram", name: "Instagram", value: "@mobilshopzipo", href: store.instagram },
];

export default function ContactPage() {
  return (
    <div className="wrap catalog-main contact-page">
      <Breadcrumb current="Kontakti" />
      <div className={styles.layout}>
        <section className={`contact-info ${styles.info}`}>
          <h1 className="page-title">Na gjen në Pejë</h1>
          <p className="page-lead">
            Për çmimin, ngjyrën ose disponueshmërinë e një modeli, na shkruaj ose kalo në dyqan.
          </p>
          <ul className={styles.ways}>
            {ways.map(({ icon, name, value, href }) => (
              <li key={name}>
                <a href={href} {...(href.startsWith("tel:") ? {} : { target: "_blank", rel: "noopener" })}>
                  <span className={styles.icon}><Icon name={icon} /></span>
                  <span><b>{name}</b>{value}</span>
                  <Icon name="chevronRight" />
                </a>
              </li>
            ))}
          </ul>
          <div className={styles.actions}>
            <a className="btn btn-main" href={store.whatsapp} target="_blank" rel="noopener">
              <Icon name="message" /> Na shkruaj në WhatsApp
            </a>
            <a className="btn btn-outline" href={store.map} target="_blank" rel="noopener">
              <Icon name="pin" /> Hap hartën
            </a>
          </div>
        </section>
        <section className={styles.map} aria-label="Harta e zonës së dyqanit">
          <StreetMap
            alt="Hartë e qendrës së Pejës, në zonën e rrugës Mbretëresha Teutë"
            photoClass={styles.photo}
            arriving
            eager
          />
          <MapCredit className={styles.credit} />
        </section>
      </div>
    </div>
  );
}
