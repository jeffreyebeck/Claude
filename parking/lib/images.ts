import sharp from "sharp";

export type Box = { x: number; y: number; w: number; h: number }; // fractions of the image, 0 to 1

export class BadPhoto extends Error {}

/** Re-encodes an upload. sharp drops all metadata (GPS included) unless told to keep it. */
export async function cleanPhoto(input: Buffer) {
  try {
    const img = sharp(input, { limitInputPixels: 64_000_000 });
    const { format } = await img.metadata();
    if (!["jpeg", "png", "webp"].includes(format ?? "")) throw new BadPhoto();
    const { data, info } = await img
      .rotate() // apply the camera's orientation before the tag is dropped
      .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#fff" })
      .jpeg({ quality: 84 })
      .toBuffer({ resolveWithObject: true });
    if (info.width < 200 || info.height < 200) throw new BadPhoto("That photo is too small. Use one at least 200 pixels wide and tall.");
    return { data, width: info.width, height: info.height };
  } catch (e) {
    if (e instanceof BadPhoto && e.message) throw e;
    throw new BadPhoto("We couldn't read that photo. Use a JPEG, PNG or WebP.");
  }
}

export function parseBoxes(json: unknown): Box[] | null {
  try {
    const v = JSON.parse(String(json));
    if (!Array.isArray(v) || v.length > 50) return null;
    const ok = v.every((b) => b && [b.x, b.y, b.w, b.h].every((n) => typeof n === "number" && n >= 0 && n <= 1) && b.w > 0 && b.h > 0);
    return ok ? v : null;
  } catch {
    return null;
  }
}

/**
 * Covers each box for good. The region is averaged down to at most 4x2 colors before it is
 * smoothed, because an ordinary blur can leave enough of a plate to work out the characters.
 */
export async function coverBoxes(input: Buffer, boxes: Box[]) {
  if (!boxes.length) return input;
  const { width, height } = await sharp(input).metadata();
  const layers = await Promise.all(
    boxes.map(async (b) => {
      const left = Math.min(Math.floor(b.x * width), width - 1);
      const top = Math.min(Math.floor(b.y * height), height - 1);
      const w = Math.max(1, Math.min(Math.ceil(b.w * width), width - left));
      const h = Math.max(1, Math.min(Math.ceil(b.h * height), height - top));
      const tiny = await sharp(input)
        .extract({ left, top, width: w, height: h })
        .resize(Math.min(4, w), Math.min(2, h), { fit: "fill", kernel: "cubic" })
        .png()
        .toBuffer();
      return { input: await sharp(tiny).resize(w, h, { fit: "fill", kernel: "cubic" }).png().toBuffer(), left, top };
    }),
  );
  return sharp(input).composite(layers).jpeg({ quality: 84 }).toBuffer();
}
