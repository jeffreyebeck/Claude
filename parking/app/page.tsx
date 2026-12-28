import Link from "next/link";
import { feed, type Post } from "@/lib/posts";
import { OFFENSES, SCORES, SITE_BLURB, isOffense } from "@/lib/site";

// Each photo always parks the same amount of badly.
function crooked(id: string) {
  const n = parseInt(id.slice(-4), 36);
  const side = n % 2 ? 1 : -1;
  return { "--tilt": `${side * (1.5 + (n % 5))}deg`, "--drift": `${side * (n % 9)}%` } as React.CSSProperties;
}

function Stall({ post }: { post: Post }) {
  return (
    <article className="stall">
      <Link href={`/p/${post.id}`} prefetch={false}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/photos/${post.id}`} alt="" width={post.width} height={post.height} loading="lazy" style={crooked(post.id)} />
        <div>
          <p className="caption">{post.caption}</p>
          <p className="meta">{OFFENSES[post.offense]} in {post.place}</p>
          <p className="verdict">{post.score ? `${SCORES[Math.round(post.score) - 1]} (${post.score.toFixed(1)})` : "Not rated yet"}</p>
        </div>
      </Link>
    </article>
  );
}

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const sort = q.sort === "worst" ? "worst" : "new";
  const offense = isOffense(q.offense) ? q.offense : undefined;
  const page = Math.min(1000, Math.max(1, Math.floor(Number(q.page)) || 1));
  const { posts, more } = await feed({ sort, offense, page });
  const link = (p: number) => "/?" + new URLSearchParams({ sort, ...(offense && { offense }), page: String(p) });

  return (
    <>
      <div className="intro">
        <h1>The lines were right there.</h1>
        <p>{SITE_BLURB}</p>
      </div>
      <form className="filters">
        <label>
          Show
          <select name="offense" defaultValue={offense ?? ""}>
            <option value="">every offense</option>
            {Object.entries(OFFENSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>
          Sort by
          <select name="sort" defaultValue={sort}>
            <option value="new">newest</option>
            <option value="worst">worst</option>
          </select>
        </label>
        <button className="quiet">Update</button>
      </form>
      {posts.length ? (
        <div className="lot">{posts.map((p) => <Stall key={p.id} post={p} />)}</div>
      ) : (
        <div className="empty">
          <h2>{offense || page > 1 ? "Nothing parked here" : "An empty lot"}</h2>
          <p>Seen something that belongs in this spot?</p>
          <Link href="/submit" className="button">Submit a photo</Link>
        </div>
      )}
      <nav className="pager" aria-label="Pages">
        {page > 1 ? <Link href={link(page - 1)}>Previous page</Link> : <span />}
        {more && <Link href={link(page + 1)}>Next page</Link>}
      </nav>
    </>
  );
}
