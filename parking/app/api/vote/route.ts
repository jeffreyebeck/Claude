import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { allow, cookieOptions, go, hmac, isId, sameOrigin } from "@/lib/auth";
import { query } from "@/lib/db";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new Response("Forbidden", { status: 403 });
  const form = await req.formData();
  const id = form.get("id");
  const score = Number(form.get("score"));
  if (!isId(id) || ![1, 2, 3, 4, 5].includes(score)) return new Response("Bad vote", { status: 400 });
  if (!(await allow(req, "vote", 60, 60))) return go(`/p/${id}?notice=slow`);

  const jar = await cookies();
  let voter = jar.get("parking_voter")?.value;
  if (!voter) {
    voter = randomBytes(16).toString("hex");
    jar.set("parking_voter", voter, { ...cookieOptions, sameSite: "lax", maxAge: 365 * 86_400 });
  }
  await query(
    `INSERT INTO votes (post_id, voter, score) SELECT id, $2, $3 FROM posts WHERE id = $1 AND status = 'published'
     ON CONFLICT (post_id, voter) DO UPDATE SET score = excluded.score`,
    [id, hmac(voter), score],
  );
  return go(`/p/${id}?notice=voted`);
}
