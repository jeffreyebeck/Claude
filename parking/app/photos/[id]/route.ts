import { isAdmin, isId } from "@/lib/auth";
import { getPost } from "@/lib/posts";
import { storage } from "@/lib/storage";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = isId(id) ? await getPost(id) : undefined;
  const isPublic = post?.status === "published";
  if (!post || (!isPublic && !(await isAdmin()))) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(await storage().get(post.photo_key)), {
    headers: {
      "Content-Type": "image/jpeg",
      // Short, so a removed photo disappears quickly. Unreviewed photos are never cached.
      "Cache-Control": isPublic ? "public, max-age=300" : "private, no-store",
    },
  });
}
