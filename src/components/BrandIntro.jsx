import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import Icon from "./Icon";
import styles from "./BrandIntro.module.css";
import { letters } from "../data/wordmark";
import { displayPreferencesAllowed, introKey } from "../lib/privacy";

const IntroCovered = createContext(false);
let seenInVisit = false;

export function useIntroCovered() {
  return useContext(IntroCovered);
}

function shouldPlay() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (new URLSearchParams(window.location.search).get("intro") === "1")
    return true;
  if (seenInVisit) return false;
  if (!displayPreferencesAllowed()) return true;
  try {
    return sessionStorage.getItem(introKey) !== "1";
  } catch {
    return true;
  }
}

// The page loads behind the intro. Its entrance starts when the aperture opens.
export default function BrandIntro({ children }) {
  const [phase, setPhase] = useState(() =>
    shouldPlay() ? "covered" : "complete",
  );
  return (
    <IntroCovered.Provider value={phase === "covered"}>
      {phase !== "complete" && (
        <IntroOverlay phase={phase} onPhaseChange={setPhase} />
      )}
      <div
        className={styles.shell}
        data-intro-covered={phase === "covered" || undefined}
        inert={phase !== "complete"}
        aria-busy={phase !== "complete" || undefined}
      >
        {children}
      </div>
    </IntroCovered.Provider>
  );
}

function IntroOverlay({ phase, onPhaseChange }) {
  const overlay = useRef(null);
  const origin = useRef(null);
  const aperture = useRef(null);
  const maskId = useId();
  const [geometry, setGeometry] = useState({ x: 0, y: 0, radius: 1 });
  const finish = useCallback(() => {
    const restoreFocus = overlay.current?.contains(document.activeElement);
    onPhaseChange("complete");
    if (restoreFocus)
      requestAnimationFrame(() =>
        document.getElementById("kryesore")?.focus({ preventScroll: true }),
      );
  }, [onPhaseChange]);

  useEffect(() => {
    seenInVisit = true;
    try {
      if (displayPreferencesAllowed()) sessionStorage.setItem(introKey, "1");
    } catch {
      // Storage may be unavailable in private browser contexts.
    }
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const measure = () => {
      const bounds = origin.current.getBoundingClientRect();
      setGeometry({
        x: bounds.left + bounds.width / 2,
        y: bounds.top + bounds.height / 2,
        radius: Math.hypot(innerWidth, innerHeight),
      });
    };
    measure();
    window.addEventListener("resize", measure);
    const reveal = setTimeout(() => onPhaseChange("opening"), 1250);
    // Always release the storefront, even if an animation event is interrupted.
    const fallback = setTimeout(finish, 2400);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => {
      if (reduced.matches) finish();
    };
    const escape = (event) => {
      if (event.key === "Escape") finish();
    };
    reduced.addEventListener("change", preference);
    window.addEventListener("keydown", escape);
    return () => {
      clearTimeout(reveal);
      clearTimeout(fallback);
      root.style.overflow = previousOverflow;
      window.removeEventListener("resize", measure);
      window.removeEventListener("keydown", escape);
      reduced.removeEventListener("change", preference);
    };
  }, [finish, onPhaseChange]);

  return (
    <div
      ref={overlay}
      className={styles.overlay}
      data-brand-intro
      data-phase={phase}
      role="region"
      aria-label="Hyrja ZIPO"
    >
      <span className="sr-only" role="status">
        Po hapet ZIPO Mobil Shop.
      </span>
      <svg className={styles.curtain} aria-hidden="true">
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse">
            <rect width="100%" height="100%" fill="white" />
            <circle
              ref={aperture}
              className={styles.aperture}
              cx={geometry.x}
              cy={geometry.y}
              r="1"
              fill="black"
              style={{
                transformOrigin: `${geometry.x}px ${geometry.y}px`,
                "--aperture-radius": geometry.radius,
              }}
              onAnimationEnd={(event) => {
                if (event.target === aperture.current) finish();
              }}
            />
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="white"
          mask={`url(#${maskId})`}
        />
      </svg>
      <div className={styles.identity} aria-hidden="true">
        <svg className={styles.logo} viewBox="0 0 2330 760">
          <g transform="translate(0 740) skewX(-9) scale(1 -1)">
            {letters.map(([offset, path], order) => (
              <path
                className={styles.letter}
                d={path}
                transform={`translate(${offset} 0)`}
                pathLength="1"
                style={{ "--letter-order": order }}
                key={offset}
              />
            ))}
            <circle ref={origin} cx="1839" cy="363" r="1" opacity="0" />
          </g>
        </svg>
        <p className={styles.caption}>MOBIL SHOP</p>
      </div>
      <div className={styles.bottom}>
        <span>PEJË, KOSOVË</span>
        <button className={styles.skip} onClick={finish}>
          Kalo hyrjen <Icon name="arrow" />
        </button>
      </div>
    </div>
  );
}
