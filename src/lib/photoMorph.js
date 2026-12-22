// Opening a product carries its photo from the card to the product page, using the
// browser's own View Transitions. Browsers without them, reduced motion, and links
// that are not product cards keep the normal page change.
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function photoToMorph(link, destination) {
  if (!document.startViewTransition || !link || !destination.search.includes("produkt=")) return null;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  const photo = link.querySelector(".product-visual img");
  if (!photo?.naturalWidth) return null;
  const box = photo.getBoundingClientRect();
  const visible = box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
  return visible ? photo : null;
}

let settled;

// `show` renders the new page and resolves once it is in the document.
export function morphPhoto(photo, show) {
  const root = document.documentElement;
  clearTimeout(settled);
  delete root.dataset.morph;
  photo.style.viewTransitionName = "product-photo";
  const transition = document.startViewTransition(async () => {
    // Named only after the old page is captured: a product page opened from another
    // product page would otherwise hold two photos with the same name.
    photo.style.viewTransitionName = "";
    root.dataset.morph = "running";
    await Promise.race([show(), wait(600)]);
    scrollTo({ top: 0, behavior: "instant" });
    const next = document.getElementById("detail-image");
    // A photo that is already cached appears at once; a slow one must not hold the page.
    if (next && !next.complete) await Promise.race([next.decode().catch(() => {}), wait(250)]);
  });
  const landed = () => {
    // The page's own entrance lasts 1.5 s and would fade the photo in a second time.
    root.dataset.morph = "landed";
    settled = setTimeout(() => { delete root.dataset.morph; }, 1600);
  };
  transition.finished.then(landed, landed);
  transition.ready.catch(() => {});
  transition.updateCallbackDone.catch(() => {});
}
