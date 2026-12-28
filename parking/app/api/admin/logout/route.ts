import { go, sameOrigin, signOut } from "@/lib/auth";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new Response("Forbidden", { status: 403 });
  await signOut();
  return go("/");
}
