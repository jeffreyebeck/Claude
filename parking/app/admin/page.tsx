import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import ReviewCard from "@/components/review-card";
import { isAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { pendingPosts } from "@/lib/posts";

export const metadata: Metadata = { title: "Review", robots: { index: false } };

type Report = { id: string; post_id: string; reason: string; contact: string; caption: string };

const NOTICES: Record<string, string> = {
  published: "Published.",
  deleted: "Deleted, photo included.",
  dismissed: "Report dismissed.",
  gone: "That one was already handled.",
  incomplete: "Not published. Fill in every field and tick the plates and faces box.",
};

export default async function Admin({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const notice = NOTICES[(await searchParams).notice ?? ""];
  const [posts, [{ n }], reports] = await Promise.all([
    pendingPosts(),
    query<{ n: number }>("SELECT count(*)::int AS n FROM posts WHERE status = 'pending'"),
    query<Report>("SELECT r.*, p.caption FROM reports r JOIN posts p ON p.id = r.post_id ORDER BY r.id LIMIT 50"),
  ]);
  return (
    <div className="admin">
      <div className="bar">
        <h1>Review</h1>
        <form method="post" action="/api/admin/logout"><button className="quiet">Sign out</button></form>
      </div>
      {notice && <p className="notice" role="status">{notice}</p>}
      {reports.length > 0 && (
        <section>
          <h2>Reports</h2>
          {reports.map((r) => (
            <div key={r.id} className="report">
              <Link href={`/p/${r.post_id}`}>{r.caption}</Link>
              <p>{r.reason}</p>
              {r.contact && <p className="meta">Reply to {r.contact}</p>}
              <form method="post" action="/api/admin/reports">
                <button className="quiet" name="report" value={r.id}>Dismiss report</button>
              </form>
            </div>
          ))}
        </section>
      )}
      <section>
        <h2>{n ? `${n} waiting` : "Nothing waiting"}</h2>
        {posts.map(({ id, offense, caption, place, width, height }) => (
          <ReviewCard key={id} post={{ id, offense, caption, place, width, height }} />
        ))}
      </section>
    </div>
  );
}
