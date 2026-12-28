import { randomBytes } from "node:crypto";
import { allow, field, sameOrigin } from "@/lib/auth";
import { query } from "@/lib/db";
import { BadPhoto, cleanPhoto } from "@/lib/images";
import { CAPTION_MAX, PLACE_MAX, UPLOAD_MAX, isOffense } from "@/lib/site";
import { storage } from "@/lib/storage";

const MAX_PENDING = 500; // bounds what a flood of junk can cost in storage

const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Send this from the site's own form.", 403);
  // Checked before reading the body, which is held in memory.
  const size = Number(req.headers.get("content-length"));
  if (!size) return fail("The upload didn't say how big it is.", 411);
  if (size > UPLOAD_MAX + 20_000) return fail("That photo is over 15 MB. Try a smaller one.", 413);
  if (!(await allow(req, "submit", 5, 60))) return fail("That's five in an hour. Come back a bit later.", 429);

  const form = await req.formData().catch(() => null);
  if (!form) return fail("The upload got cut off. Try again.");
  if (form.get("website")) return Response.json({ ok: true }); // hidden field: only bots fill it in

  const offense = form.get("offense");
  const caption = field(form, "caption", CAPTION_MAX);
  const place = field(form, "place", PLACE_MAX);
  const photo = form.get("photo");
  if (!(photo instanceof File) || !photo.size) return fail("Add a photo.");
  if (!isOffense(offense)) return fail("Pick an offense.");
  if (!caption) return fail("Add a caption.");
  if (!place) return fail("Add a city or neighborhood.");
  if (form.get("agree") !== "yes") return fail("Confirm that you took the photo.");

  const [{ n }] = await query<{ n: number }>("SELECT count(*)::int AS n FROM posts WHERE status = 'pending'");
  if (n >= MAX_PENDING) return fail("The review pile is full. Try again tomorrow.", 503);

  let clean;
  try {
    clean = await cleanPhoto(Buffer.from(await photo.arrayBuffer()));
  } catch (e) {
    if (e instanceof BadPhoto) return fail(e.message);
    throw e;
  }
  const id = BigInt("0x" + randomBytes(10).toString("hex")).toString(36).padStart(10, "0").slice(-10);
  const key = `${randomBytes(16).toString("hex")}.jpg`;
  await storage().put(key, clean.data);
  try {
    await query(
      "INSERT INTO posts (id, offense, caption, place, photo_key, width, height) VALUES ($1,$2,$3,$4,$5,$6,$7)",
      [id, offense, caption, place, key, clean.width, clean.height],
    );
  } catch (e) {
    await storage().del(key);
    throw e;
  }
  return Response.json({ ok: true });
}
