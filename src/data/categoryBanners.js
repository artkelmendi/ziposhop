// Dedicated banner photography; product and category-card images stay separate.
// `tone` is the brightness of the photo, so the category name stays readable on it.
const widths = [640, 1280, 1920];
const banner = (id, tone) => ({ image: `banner-${id}-1280.webp`, stem: `banner-${id}`, widths, tone });

export const categoryBanners = {
  telefona: banner("telefona", "dark"),
  motore: banner("motore", "dark"),
  trotineta: banner("trotineta", "dark"),
  tableta: banner("tableta", "light"),
  aksesore: banner("aksesore", "light"),
};
