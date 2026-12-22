import { supabase } from "./client";

// The part of a photo that holds the product. Empty space around it, transparent or plain
// white, is left out, so every product fills its card the same way. Photos with any other
// background are kept whole.
function contentBox(bitmap) {
  const whole = { x: 0, y: 0, width: bitmap.width, height: bitmap.height };
  const factor = Math.min(1, 240 / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * factor));
  const height = Math.max(1, Math.round(bitmap.height * factor));
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(bitmap, 0, 0, width, height);
  const pixels = context.getImageData(0, 0, width, height).data;
  const corners = [0, width - 1, width * (height - 1), width * height - 1].map((index) => index * 4);
  const darkest = (index) => Math.min(pixels[index], pixels[index + 1], pixels[index + 2]);
  const transparent = corners.every((index) => pixels[index + 3] < 8);
  const white = corners.every((index) => pixels[index + 3] > 250 && darkest(index) > 240);
  if (!transparent && !white) return whole;

  const limit = Math.min(...corners.map(darkest)) - 9;
  let left = width, right = -1, top = height, bottom = -1;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      if (transparent ? pixels[index + 3] < 14 : darkest(index) >= limit) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  if (right < left) return whole;
  // Keep a little air around the product.
  const air = Math.max(right - left, bottom - top) * 0.03 + 1;
  const x = Math.max(0, left - air) / factor;
  const y = Math.max(0, top - air) / factor;
  return {
    x,
    y,
    width: Math.min(bitmap.width, (right + 1 + air) / factor) - x,
    height: Math.min(bitmap.height, (bottom + 1 + air) / factor) - y,
  };
}

async function compress(file, maxWidth) {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  try {
    const box = contentBox(bitmap);
    const factor = Math.min(1, maxWidth / Math.max(box.width, box.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(box.width * factor));
    canvas.height = Math.max(1, Math.round(box.height * factor));
    canvas
      .getContext("2d")
      .drawImage(
        bitmap,
        box.x,
        box.y,
        box.width,
        box.height,
        0,
        0,
        canvas.width,
        canvas.height,
      );
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.84),
    );
    if (!blob) throw new Error("Image conversion failed");
    if (blob.size > 3145728)
      throw new Error(
        "Fotografia është shumë e madhe. Provo një fotografi më të vogël.",
      );
    return blob;
  } finally {
    bitmap.close();
  }
}

// Upload on Save, so abandoning an editor never leaves unused uploads behind.
export async function uploadImages(entries) {
  const uploaded = [];
  const images = [];
  try {
    for (const entry of entries) {
      if (!entry.file) {
        images.push({
          url: entry.url,
          thumbnail: entry.thumbnail || entry.url,
        });
        continue;
      }
      const id = crypto.randomUUID();
      const [large, small] = await Promise.all([
        compress(entry.file, 1600),
        compress(entry.file, 640),
      ]);
      const pair = [];
      for (const [name, blob] of [
        ["large", large],
        ["small", small],
      ]) {
        const path = `${id}-${name}.${blob.type === "image/webp" ? "webp" : "png"}`;
        const { error } = await supabase.storage
          .from("product-media")
          .upload(path, blob, {
            contentType: blob.type,
            cacheControl: "31536000",
            upsert: false,
          });
        if (error) throw error;
        uploaded.push(path);
        pair.push(
          supabase.storage.from("product-media").getPublicUrl(path).data
            .publicUrl,
        );
      }
      images.push({ url: pair[0], thumbnail: pair[1] });
    }
    return { images, uploaded };
  } catch (error) {
    await removeUploads(uploaded);
    throw error;
  }
}

export async function removeUploads(paths) {
  if (paths.length) await supabase.storage.from("product-media").remove(paths);
}

export function productImages(product) {
  if (product?.images?.length) return product.images;
  const urls = [
    product?.image,
    ...(product?.views || []).map((view) => view.at(-1)),
    ...(product?.finishes || []).map((finish) => finish.at(-1)),
  ].filter(Boolean);
  return [...new Set(urls)].map((url) => ({ url, thumbnail: url }));
}

// Every storage URL a product or category record points to.
export function mediaUrls(record) {
  if (!record) return [];
  return [
    record.image,
    record.thumbnail,
    ...(record.images || []).flatMap((image) => [image?.url, image?.thumbnail]),
    ...(Array.isArray(record.artwork) ? record.artwork : []),
  ].filter((url) => typeof url === "string" && url);
}

function storagePath(url) {
  const prefix = supabase.storage.from("product-media").getPublicUrl("").data.publicUrl;
  const base = prefix.endsWith("/") ? prefix : prefix + "/";
  if (!url.startsWith(base)) return null;
  const path = decodeURIComponent(url.slice(base.length).split(/[?#]/)[0]);
  return path && !path.includes("/") ? path : null;
}

// After a save or delete, remove uploads that no record references any more:
// replaced photos, deleted products and unused category thumbnails.
// Runs against the freshly loaded admin catalog (which includes drafts and hidden
// categories), only touches this bucket's own uploads, and never blocks the editor.
export async function pruneMedia(candidates, catalog) {
  if (!candidates?.length || !catalog || catalog.products.length >= 1000) return;
  const used = new Set(
    [...catalog.products, ...catalog.categories].flatMap(mediaUrls),
  );
  const paths = [
    ...new Set(
      candidates.filter((url) => !used.has(url)).map(storagePath).filter(Boolean),
    ),
  ];
  if (!paths.length) return;
  try {
    await supabase.storage.from("product-media").remove(paths);
  } catch {
    /* Leftover files are harmless; they can still be removed from Storage. */
  }
}
