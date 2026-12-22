// On touch devices one hundredth of the screen height is measured once and kept in
// pixels (--svh), so nothing moves when the phone browser hides its bars. Some browsers
// resize the page itself when that happens, which makes plain svh jump as well. The
// value is checked again until the visitor first touches or scrolls, and afterwards
// only changes when the phone is turned. Computers keep the CSS value.
export function lockScreenHeight() {
  if (!matchMedia("(hover: none) and (pointer: coarse)").matches) return;
  const longest = Math.max(screen.width, screen.height) + 1;
  let width = 0;
  let used = false;
  function measure() {
    if (!innerHeight || innerWidth > longest || innerHeight > longest) return;
    width = innerWidth;
    document.documentElement.style.setProperty("--svh", innerHeight / 100 + "px");
  }
  const check = () => { if (!used || innerWidth !== width) measure(); };
  const use = () => { used = true; };
  measure();
  addEventListener("touchstart", use, { passive: true, once: true });
  addEventListener("scroll", use, { passive: true, once: true });
  addEventListener("load", check);
  addEventListener("resize", () => { if (innerWidth !== width) measure(); });
}
