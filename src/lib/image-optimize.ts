/**
 * Browser-side photo preparation for the website.
 *
 *  • Any phone / camera photo is accepted (JPEG, PNG, WebP, AVIF, and HEIC where the browser can decode it).
 *  • The longest edge is limited to 2560 px: sharp on retina screens and full-width heroes, while the
 *    site (next/image) still serves smaller sizes per device. Smaller photos are never enlarged.
 *  • Re-encoded as high-quality WebP (q 0.92 — visually lossless); the original is kept if re-encoding
 *    would not make it smaller.
 *  • Orientation (EXIF) is applied, transparency is preserved, downscaling is done in steps for crisp results.
 */

export const MAX_EDGE = 2560;
export const MAX_INPUT_BYTES = 60 * 1024 * 1024;
export const MAX_OUTPUT_BYTES = 9 * 1024 * 1024; // storage bucket limit is 10 MB
const QUALITY = 0.92;

export class UnreadableImageError extends Error {}

async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Older Safari: fall back to an <img> element (which also applies EXIF orientation).
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      await img.decode();
      return img;
    } catch {
      throw new UnreadableImageError(file.name);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

function drawScaled(source: CanvasImageSource, sw: number, sh: number, tw: number, th: number) {
  // Halve repeatedly while the image is much larger than the target — avoids the aliasing of a single big jump.
  let current: CanvasImageSource = source;
  let cw = sw;
  let ch = sh;
  while (cw / 2 > tw && ch / 2 > th) {
    const step = document.createElement("canvas");
    step.width = Math.round(cw / 2);
    step.height = Math.round(ch / 2);
    const c = step.getContext("2d")!;
    c.imageSmoothingQuality = "high";
    c.drawImage(current, 0, 0, step.width, step.height);
    current = step;
    cw = step.width;
    ch = step.height;
  }
  const out = document.createElement("canvas");
  out.width = tw;
  out.height = th;
  const ctx = out.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(current, 0, 0, tw, th);
  return out;
}

function hasAlpha(canvas: HTMLCanvasElement) {
  const probe = document.createElement("canvas");
  probe.width = probe.height = 64;
  const ctx = probe.getContext("2d")!;
  ctx.drawImage(canvas, 0, 0, 64, 64);
  const data = ctx.getImageData(0, 0, 64, 64).data;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 250) return true;
  return false;
}

export async function optimizeImage(file: File): Promise<File> {
  const bitmap = await decode(file);
  const sw = "naturalWidth" in bitmap ? bitmap.naturalWidth : bitmap.width;
  const sh = "naturalHeight" in bitmap ? bitmap.naturalHeight : bitmap.height;
  if (!sw || !sh) throw new UnreadableImageError(file.name);

  const scale = Math.min(1, MAX_EDGE / Math.max(sw, sh));
  const tw = Math.max(1, Math.round(sw * scale));
  const th = Math.max(1, Math.round(sh * scale));
  const canvas = drawScaled(bitmap, sw, sh, tw, th);
  if ("close" in bitmap) bitmap.close();

  const base = file.name.replace(/\.[^.]+$/, "") || "photo";
  const alpha = file.type === "image/png" && hasAlpha(canvas);

  let out: Blob | null = null;
  let ext = "webp";
  for (const q of [QUALITY, 0.86, 0.8]) {
    out = await toBlob(canvas, "image/webp", q);
    if (out && out.type !== "image/webp") {
      // Browser cannot encode WebP (older Safari): fall back to JPEG, or PNG when transparency matters.
      out = await toBlob(canvas, alpha ? "image/png" : "image/jpeg", q);
      ext = alpha ? "png" : "jpg";
    }
    if (out && out.size <= MAX_OUTPUT_BYTES) break;
  }
  if (!out) throw new UnreadableImageError(file.name);

  // Already small, not resized and the browser's re-encode is not smaller: keep the untouched original.
  const keepOriginal =
    scale === 1 && ["image/jpeg", "image/webp", "image/avif"].includes(file.type) && file.size <= out.size && file.size <= MAX_OUTPUT_BYTES;
  if (keepOriginal) return file;
  if (out.size > MAX_OUTPUT_BYTES) throw new UnreadableImageError(file.name);

  return new File([out], `${base}.${ext}`, { type: out.type, lastModified: Date.now() });
}
