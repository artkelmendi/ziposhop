import { useCallback, useState } from "react";

// Every product lights the surface it stands on. The colour is read once from the
// product's own photo, so photos added later through the catalog get it as well.
const SIZE = 24;
const cache = new Map();
let context;

const linear = (value) => {
  const channel = value / 255;
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
};

function toOklab(red, green, blue) {
  const r = linear(red), g = linear(green), b = linear(blue);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function read(image) {
  context ??= Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE })
    .getContext("2d", { willReadFrequently: true });
  context.clearRect(0, 0, SIZE, SIZE);
  context.drawImage(image, 0, 0, SIZE, SIZE);
  const pixels = context.getImageData(0, 0, SIZE, SIZE).data;

  let a = 0, b = 0, weight = 0, chroma = 0, count = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 150) continue;
    const [lightness, x, y] = toOklab(pixels[i], pixels[i + 1], pixels[i + 2]);
    // Plain white, whether it is the product or a studio backdrop, carries no colour.
    if (lightness > 0.96) continue;
    const strength = Math.hypot(x, y);
    const influence = strength * Math.min(1, lightness * 2);
    a += x * influence;
    b += y * influence;
    weight += influence;
    chroma += strength;
    count++;
  }
  // How the photo sits on a tinted surface: a cutout as it is, a white studio
  // backdrop blended away, any other photograph as a framed picture.
  const corners = [0, SIZE - 1, SIZE * (SIZE - 1), SIZE * SIZE - 1].map((index) => index * 4);
  const opaque = corners.every((index) => pixels[index + 3] > 250);
  const backdrop = Math.min(...corners.flatMap((index) => [...pixels.slice(index, index + 3)]));
  const cut = !opaque ? "clear" : backdrop > 232 ? "studio" : "photo";
  // An almost white backdrop is raised to pure white, or its edges would show on the tint.
  const lift = cut === "studio" && backdrop < 253 ? Number((255 / (backdrop - 2)).toFixed(3)) : undefined;

  const average = count ? chroma / count : 0;
  if (!weight || average < 0.016) return { cut, lift };
  let hue = (Math.atan2(b, a) * 180) / Math.PI;
  if (hue < 0) hue += 360;
  let amount = 0.014 + 0.034 * Math.min(1, average / 0.1);
  // The shop uses no yellow: champagne and titanium tones lean towards sand instead.
  if (hue > 68 && hue < 125) {
    hue = 62;
    amount *= 0.6;
  }
  return { cut, lift, hue: Math.round(hue), amount: Number(amount.toFixed(4)) };
}

export async function lightFor(image) {
  const src = image.currentSrc || image.src;
  if (cache.has(src)) return cache.get(src);
  let light = null;
  try {
    let source = image;
    if (new URL(src, location.href).origin !== location.origin) {
      // Photos on another host are read from a separate anonymous copy, so a host
      // that does not allow it only loses the tint, never the visible photo.
      source = new Image();
      source.crossOrigin = "anonymous";
      source.src = src;
      await source.decode();
    }
    light = read(source);
  } catch {
    /* The neutral surface stays. */
  }
  cache.set(src, light);
  return light;
}

// `props` go on the surface, `onReady` on the Media inside it.
export function useProductLight() {
  const [light, setLight] = useState(null);
  const onReady = useCallback((image) => {
    const run = () => lightFor(image).then(setLight);
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 400 });
    else setTimeout(run, 0);
  }, []);
  return {
    onReady,
    props: {
      "data-cut": light?.cut,
      style: light
        ? { "--light-hue": light.hue, "--light-amount": light.amount, "--lift": light.lift }
        : undefined,
    },
  };
}
