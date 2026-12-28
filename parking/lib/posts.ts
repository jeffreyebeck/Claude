import { query } from "./db";
import type { Offense } from "./site";

export type Post = {
  id: string;
  status: "pending" | "published";
  offense: Offense;
  caption: string;
  place: string;
  photo_key: string;
  width: number;
  height: number;
  submitted_at: Date;
  published_at: Date | null;
  votes: number;
  score: number | null;
};

export const PAGE_SIZE = 24;

const SELECT = `SELECT p.*, count(v.score)::int AS votes, avg(v.score)::float AS score
  FROM posts p LEFT JOIN votes v ON v.post_id = p.id`;

export async function feed(o: { sort: "new" | "worst"; offense?: Offense; page: number }) {
  // "Worst" pulls small samples toward 3, so a single 5 can't top the list.
  const order = o.sort === "worst" ? "(coalesce(sum(v.score), 0) + 15.0) / (count(v.score) + 5) DESC," : "";
  const rows = await query<Post>(
    `${SELECT} WHERE p.status = 'published' AND ($1::text IS NULL OR p.offense = $1)
     GROUP BY p.id ORDER BY ${order} p.published_at DESC, p.id LIMIT ${PAGE_SIZE + 1} OFFSET $2`,
    [o.offense ?? null, (o.page - 1) * PAGE_SIZE],
  );
  return { posts: rows.slice(0, PAGE_SIZE), more: rows.length > PAGE_SIZE };
}

export async function getPost(id: string) {
  return (await query<Post>(`${SELECT} WHERE p.id = $1 GROUP BY p.id`, [id]))[0];
}

export async function pendingPosts() {
  return query<Post>(`${SELECT} WHERE p.status = 'pending' GROUP BY p.id ORDER BY p.submitted_at LIMIT 10`);
}
