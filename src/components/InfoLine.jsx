import { useEffect, useRef, useState } from "react";
import AppLink from "./AppLink";
import Icon from "./Icon";
import { store } from "../data/store";
import { reducedMotion } from "../lib/shop";
import styles from "./InfoLine.module.css";

const lines = [
  { icon: "pin", text: `Na gjen në ${store.address}, Pejë`, to: "/kontakti/" },
  { icon: "wrench", text: "Ndërrim ekrani dhe baterie për telefonin tënd", to: "/#zipo-servis" },
  { icon: "phone", text: `Na telefono: ${store.phone}`, href: store.phoneHref },
];

// A thin line above the header. It turns to the next message every few seconds, and
// waits while the pointer or the keyboard is on it, or while it is off the screen.
export default function InfoLine() {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const line = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(line.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (held || !onScreen || reducedMotion()) return;
    const timer = setInterval(() => {
      if (!document.hidden) setIndex((value) => (value + 1) % lines.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [held, onScreen]);
  return (
    <div
      className={styles.line}
      ref={line}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {lines.map((item, i) => {
        const state = i === index ? "now" : i === (index + lines.length - 1) % lines.length ? "before" : "after";
        const content = <><Icon name={item.icon} />{item.text}</>;
        const props = { className: styles.message, "data-state": state, inert: i !== index, "aria-hidden": i !== index || undefined };
        return item.to
          ? <AppLink key={item.icon} to={item.to} {...props}>{content}</AppLink>
          : <a key={item.icon} href={item.href} {...props}>{content}</a>;
      })}
    </div>
  );
}
