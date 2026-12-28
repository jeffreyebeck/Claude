import { allow, field, go, isId, sameOrigin } from "@/lib/auth";
import { query } from "@/lib/db";
import { REASON_MAX } from "@/lib/site";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new Response("Forbidden", { status: 403 });
  const form = await req.formData();
  const id = form.get("id");
  const reason = field(form, "reason", REASON_MAX);
  if (!isId(id) || !reason) return new Response("Bad report", { status: 400 });
  if (!(await allow(req, "report", 10, 60))) return go(`/p/${id}?notice=slow`);
  await query(
    "INSERT INTO reports (post_id, reason, contact) SELECT id, $2, $3 FROM posts WHERE id = $1 AND status = 'published'",
    [id, reason, field(form, "contact", 200)],
  );
  return go(`/p/${id}?notice=reported`);
}
