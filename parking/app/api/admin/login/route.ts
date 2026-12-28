import { allow, go, passwordMatches, sameOrigin, signIn } from "@/lib/auth";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new Response("Forbidden", { status: 403 });
  if (!(await allow(req, "login", 10, 15))) return go("/admin/login?error=slow");
  const form = await req.formData();
  if (!passwordMatches(String(form.get("password") ?? ""))) return go("/admin/login?error=wrong");
  await signIn();
  return go("/admin");
}
