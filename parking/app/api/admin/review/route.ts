import { randomBytes } from "node:crypto";
import { field, go, isAdmin, isId, sameOrigin } from "@/lib/auth";
import { query } from "@/lib/db";
import { coverBoxes, parseBoxes } from "@/lib/images";
import { getPost } from "@/lib/posts";
import { CAPTION_MAX, PLACE_MAX, isOffense } from "@/lib/site";
import { storage } from "@/lib/storage";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new Response("Forbidden", { status: 403 });
  if (!(await isAdmin())) return go("/admin/login");
  const form = await req.formData();
  const id = form.get("id");
  const post = isId(id) ? await getPost(id) : undefined;
  if (!post) return go("/admin?notice=gone");

  if (form.get("action") === "delete") {
    // Photo first: if that fails, the post is still listed and can be deleted again.
    await storage().del(post.photo_key);
    await query("DELETE FROM posts WHERE id = $1", [post.id]);
    return go("/admin?notice=deleted");
  }

  if (form.get("action") !== "publish") return new Response("Unknown action", { status: 400 });
  const boxes = parseBoxes(form.get("boxes"));
  const offense = form.get("offense");
  const caption = field(form, "caption", CAPTION_MAX);
  const place = field(form, "place", PLACE_MAX);
  if (!boxes || !isOffense(offense) || !caption || !place || form.get("checked") !== "yes") {
    return go("/admin?notice=incomplete");
  }
  if (post.status !== "pending") return go("/admin?notice=gone");

  const key = `${randomBytes(16).toString("hex")}.jpg`;
  await storage().put(key, await coverBoxes(await storage().get(post.photo_key), boxes));
  const updated = await query(
    `UPDATE posts SET status = 'published', published_at = now(), photo_key = $2, offense = $3, caption = $4, place = $5
     WHERE id = $1 AND status = 'pending' RETURNING id`,
    [post.id, key, offense, caption, place],
  );
  // Keep only the covered copy; or, if someone else got there first, only theirs.
  await storage().del(updated.length ? post.photo_key : key);
  return go("/admin?notice=published");
}
