import { Pool, type QueryResultRow } from "pg";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS posts (
  id text PRIMARY KEY,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published')),
  offense text NOT NULL,
  caption text NOT NULL,
  place text NOT NULL,
  photo_key text NOT NULL,
  width int NOT NULL,
  height int NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);
CREATE INDEX IF NOT EXISTS posts_feed ON posts (status, published_at DESC);
CREATE TABLE IF NOT EXISTS votes (
  post_id text NOT NULL REFERENCES posts ON DELETE CASCADE,
  voter text NOT NULL,
  score int NOT NULL CHECK (score BETWEEN 1 AND 5),
  PRIMARY KEY (post_id, voter)
);
CREATE TABLE IF NOT EXISTS reports (
  id bigserial PRIMARY KEY,
  post_id text NOT NULL REFERENCES posts ON DELETE CASCADE,
  reason text NOT NULL,
  contact text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS rate_events (
  key text NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rate_events_key ON rate_events (key, at);
`;

const g = globalThis as unknown as { parkingDb?: Promise<Pool> };

async function connect() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const url = new URL(process.env.DATABASE_URL);
  const ca = process.env.DATABASE_CA_CERT;
  // An sslmode in the URL would override the CA below, so drop it when we have one.
  if (ca) url.searchParams.delete("sslmode");
  const pool = new Pool({ connectionString: url.toString(), max: 5, ...(ca && { ssl: { ca } }) });
  pool.on("error", (e) => console.error("Idle database connection failed", e.message));
  const client = await pool.connect();
  try {
    // The lock stops two instances from creating the tables at the same moment.
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(7275464)");
    await client.query(SCHEMA);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
  return pool;
}

export async function query<T extends QueryResultRow>(sql: string, args: unknown[] = []) {
  g.parkingDb ??= connect().catch((e) => {
    g.parkingDb = undefined;
    throw e;
  });
  return (await (await g.parkingDb).query<T>(sql, args)).rows;
}
