import { go, isAdmin, sameOrigin } from "@/lib/auth";
import { query } from "@/lib/db";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new Response("Forbidden", { status: 403 });
  if (!(await isAdmin())) return go("/admin/login");
  const id = String((await req.formData()).get("report") ?? "");
  if (!/^\d{1,18}$/.test(id)) return new Response("Bad report", { status: 400 });
  await query("DELETE FROM reports WHERE id = $1", [id]);
  return go("/admin?notice=dismissed");
}
