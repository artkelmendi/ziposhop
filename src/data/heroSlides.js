import { whatsapp } from "../lib/shop";
import { catalogUrl } from "./store";

// The sliding banner. A slide with a `category` takes its name, description and lowest
// price from the catalog, and stays away while the shop has no such category.
// Each product stands at x/y with width w, in hundredths of the picture area, on a
// computer; `phone` replaces those numbers on small screens. `depth` is how much further
// than the slide itself the product travels, and `turn` its resting angle.
export const heroSlides = [
  {
    id: "zipo",
    title: ["Për çdo ditë", "Për çdo lëvizje"],
    text: "Telefona, lëvizje elektrike dhe pajisje për ritmin tënd.",
    action: "Zbulo produktet",
    to: catalogUrl(),
    ink: "#0e2c37",
    from: "#e6f5fa",
    to2: "#9ed4e6",
    items: [
      { src: "moto-niu.webp", x: 25, y: 0, w: 43, depth: 20, phone: { x: 21, y: 6, w: 44 } },
      { src: "scooter-g2.webp", x: 71, y: 0, w: 32, depth: 34, phone: { x: 66, y: 5, w: 35 } },
      { src: "tablet-air-blue.webp", x: 2, y: 0, w: 27, depth: 30, turn: -4, phone: { x: 1, y: 1, w: 28 } },
      { src: "phone-17-pro-orange.webp", x: 46, y: 0, w: 21.5, depth: 52, phone: { x: 45, y: 0, w: 23 } },
      { src: "audio-airpods-pro-3.webp", x: 66, y: 0, w: 12, depth: 66, phone: { x: 68, y: 0, w: 14 } },
      { src: "watch-se-3.webp", x: 27, y: 0, w: 11.5, depth: 60, phone: { x: 29, y: 0, w: 13 } },
    ],
  },
  {
    id: "telefona",
    category: "telefona",
    action: "Shiko telefonat",
    ink: "#fff",
    from: "#0d2136",
    to2: "#2b5f8f",
    items: [
      { src: "phone-air-blue.webp", x: 9, y: 5, w: 26, depth: 22, turn: -9, phone: { x: 6, y: 4, w: 29 } },
      { src: "phone-17-lavender.webp", x: 65, y: 5, w: 26, depth: 30, turn: 9, phone: { x: 65, y: 4, w: 29 } },
      { src: "phone-17-pro-orange.webp", x: 31.5, y: 0, w: 37, depth: 58, phone: { x: 30, y: 0, w: 40 } },
    ],
  },
  {
    id: "motore",
    category: "motore",
    action: "Shiko motorët",
    ink: "#fff",
    from: "#04495b",
    to2: "#1c9fbd",
    items: [{ src: "moto-niu.webp", x: 14, y: 3, w: 74, depth: 52, phone: { x: 14, y: 1, w: 72 } }],
  },
  {
    id: "trotineta",
    category: "trotineta",
    action: "Shiko trotinetat",
    ink: "#331206",
    from: "#ffd0b0",
    to2: "#f28a55",
    items: [{ src: "scooter-g2.webp", x: 18, y: 3, w: 66, depth: 52, phone: { x: 18, y: 1, w: 64 } }],
  },
  {
    id: "servis",
    title: ["Servisim"],
    text: "Ndërrim ekrani dhe baterie për telefonin tuaj.",
    action: "Na kontaktoni",
    href: whatsapp("Përshëndetje ZIPO! Dua të pyes për servisimin e telefonit tim."),
    ink: "#fff",
    from: "#083f86",
    to2: "#1467c4",
    photo: { src: "services/repair.webp", small: "services/repair-mobile.webp" },
  },
];
