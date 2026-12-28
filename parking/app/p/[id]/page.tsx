import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import ConfirmButton from "@/components/confirm-button";
import ShareButton from "@/components/share-button";
import { hmac, isAdmin, isId } from "@/lib/auth";
import { query } from "@/lib/db";
import { getPost } from "@/lib/posts";
import { OFFENSES, REASON_MAX, SCORES } from "@/lib/site";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ notice?: string }> };

const NOTICES: Record<string, string> = {
  voted: "Your rating is in. You can change it any time.",
  reported: "Thanks. We'll look at your report.",
  slow: "That's a lot in one hour. Try again a bit later.",
};

const load = cache(async (id: string) => {
  const post = isId(id) ? await getPost(id) : undefined;
  if (post?.status !== "published") notFound();
  return post;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await load((await params).id);
  const description = `${OFFENSES[post.offense]} in ${post.place}`;
  return {
    title: post.caption,
    description,
    openGraph: { title: post.caption, description, images: [{ url: `/photos/${post.id}`, width: post.width, height: post.height }] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function PostPage({ params, searchParams }: Props) {
  const post = await load((await params).id);
  const notice = NOTICES[(await searchParams).notice ?? ""];
  const voter = (await cookies()).get("parking_voter")?.value;
  const mine = voter
    ? (await query<{ score: number }>("SELECT score FROM votes WHERE post_id = $1 AND voter = $2", [post.id, hmac(voter)]))[0]?.score
    : undefined;

  return (
    <>
      {notice && <p className="notice" role="status">{notice}</p>}
      <article className="post">
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/photos/${post.id}`} alt={`${OFFENSES[post.offense]}: ${post.caption}`} width={post.width} height={post.height} />
        </figure>
        <div className="side">
          <div className="stack">
            <h1>{post.caption}</h1>
            <p className="meta">
              {OFFENSES[post.offense]} in {post.place}, {post.published_at!.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}
            </p>
            <ShareButton title={post.caption} />
          </div>
          <form method="post" action="/api/vote" className="stack">
            <input type="hidden" name="id" value={post.id} />
            <h2>How big an asshole?</h2>
            {post.score && (
              <p><span className="score">{post.score.toFixed(1)} out of 5</span> from {post.votes} {post.votes === 1 ? "rating" : "ratings"}</p>
            )}
            <div className="scale">
              {SCORES.map((label, i) => (
                <button key={label} name="score" value={i + 1} aria-pressed={mine === i + 1}>{i + 1} {label}</button>
              ))}
            </div>
          </form>
          <details>
            <summary>Report this or ask us to remove it</summary>
            <form method="post" action="/api/report" className="fields">
              <input type="hidden" name="id" value={post.id} />
              <label className="field">
                <span>What&apos;s wrong with it?</span>
                <textarea name="reason" rows={3} maxLength={REASON_MAX} required />
              </label>
              <label className="field">
                <span>Email (optional)</span>
                <input type="email" name="contact" maxLength={200} />
                <span className="hint">Only used to reply to you.</span>
              </label>
              <button className="quiet">Send report</button>
            </form>
          </details>
          {(await isAdmin()) && (
            <form method="post" action="/api/admin/review">
              <input type="hidden" name="id" value={post.id} />
              <ConfirmButton name="action" value="delete" message="Delete this post and its photo for good?">Delete post</ConfirmButton>
            </form>
          )}
        </div>
      </article>
    </>
  );
}
