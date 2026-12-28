// Runs the built site against a real database. Needs `npm run build` first and
// TEST_DATABASE_URL pointing at an EMPTY, throwaway database.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import pg from "pg";
import sharp from "sharp";

const PORT = 3917;
const BASE = `http://localhost:${PORT}`;
const PASSWORD = "correct horse battery";
let server, dir, db, admin;
let ip = 0;

// Each call comes from a new address unless one is given, so rate limits don't collide.
function post(url, fields, { cookie, from = `10.0.0.${++ip}`, origin = BASE } = {}) {
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.append(k, v);
  const headers = { origin, "x-test-ip": from, ...(cookie && { cookie }) };
  return fetch(BASE + url, { method: "POST", body, headers, redirect: "manual" });
}

const get = (url, cookie) => fetch(BASE + url, { headers: cookie ? { cookie } : {}, redirect: "manual" });

// Left half fine black and white stripes, right half red, with GPS data attached.
async function photo() {
  const px = Buffer.alloc(800 * 600 * 3);
  for (let i = 0; i < 800 * 600; i++) {
    const x = i % 800;
    px.set(x < 400 ? Array(3).fill(Math.floor(x / 10) % 2 ? 255 : 0) : [220, 20, 20], i * 3);
  }
  const buf = await sharp(px, { raw: { width: 800, height: 600, channels: 3 } })
    .withExif({ IFD3: { GPSLatitudeRef: "N", GPSLatitude: "40/1 44/1 54/1" } }).jpeg().toBuffer();
  assert.ok((await sharp(buf).metadata()).exif, "the test photo should start with EXIF");
  return new File([buf], "car.jpg", { type: "image/jpeg" });
}

const entry = async (over = {}) => ({ photo: await photo(), offense: "two-spots", caption: "Two <b>spots</b>", place: "Astoria", agree: "yes", ...over });

async function pendingId() {
  return (await db.query("SELECT id FROM posts WHERE status = 'pending' ORDER BY submitted_at DESC LIMIT 1")).rows[0].id;
}

const contrast = async (buf) => {
  const s = await sharp(await sharp(buf).extract({ left: 100, top: 100, width: 200, height: 200 }).png().toBuffer()).greyscale().stats();
  return s.channels[0].stdev;
};

before(async () => {
  const url = process.env.TEST_DATABASE_URL;
  assert.ok(url, "Set TEST_DATABASE_URL to an empty, throwaway database");
  db = new pg.Client(url);
  await db.connect();
  dir = await mkdtemp(path.join(tmpdir(), "parking-"));
  server = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
    stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, DATABASE_URL: url, PHOTO_DIR: dir, SPACES_BUCKET: "", ADMIN_PASSWORD: PASSWORD, SESSION_SECRET: "x".repeat(40), SITE_URL: BASE, CLIENT_IP_HEADER: "x-test-ip" },
  });
  for (let i = 0; i < 60; i++) {
    if (await get("/healthz").then((r) => r.ok, () => false)) break;
    await new Promise((r) => setTimeout(r, 250));
  }
  const res = await post("/api/admin/login", { password: PASSWORD });
  assert.equal(res.headers.get("location"), "/admin");
  admin = res.headers.get("set-cookie").split(";")[0];
});

after(async () => {
  server?.kill();
  await db?.end();
  if (dir) await rm(dir, { recursive: true, force: true });
});

test("a photo stays private until published, then only the covered copy exists", async () => {
  assert.equal((await post("/api/submit", await entry())).status, 200);
  const id = await pendingId();

  assert.equal((await get(`/p/${id}`)).status, 404);
  assert.equal((await get(`/photos/${id}`)).status, 404);
  assert.ok(!(await (await get("/")).text()).includes(id));

  const res = await get(`/photos/${id}`, admin);
  assert.equal(res.headers.get("cache-control"), "private, no-store");
  const original = Buffer.from(await res.arrayBuffer());
  assert.equal((await sharp(original).metadata()).exif, undefined);
  assert.ok((await contrast(original)) > 80);

  const review = { id, action: "publish", offense: "diagonal", caption: "Fixed <i>caption</i>", place: "Queens", boxes: JSON.stringify([{ x: 0, y: 0, w: 0.5, h: 1 }]) };
  assert.equal((await post("/api/admin/review", { ...review, checked: "yes" })).headers.get("location"), "/admin/login");
  assert.equal((await post("/api/admin/review", review, { cookie: admin })).headers.get("location"), "/admin?notice=incomplete");
  assert.equal((await get(`/photos/${id}`)).status, 404);
  assert.equal((await post("/api/admin/review", { ...review, checked: "yes" }, { cookie: admin })).headers.get("location"), "/admin?notice=published");

  const published = Buffer.from(await (await get(`/photos/${id}`)).arrayBuffer());
  assert.ok((await contrast(published)) < 12, "stripes under the cover should be gone");
  assert.equal((await readdir(dir)).length, 1, "the uncovered original should be deleted");

  const page = await (await get(`/p/${id}`)).text();
  assert.ok(page.includes("Fixed &lt;i&gt;caption"));
  assert.ok(!page.includes("<i>caption"));
  assert.ok(page.includes(`${BASE}/photos/${id}`), "share preview should have an absolute photo address");

  // Votes: one per visitor, changeable.
  const first = await post("/api/vote", { id, score: "5" });
  const voter = first.headers.get("set-cookie").split(";")[0];
  await post("/api/vote", { id, score: "2" }, { cookie: voter });
  await post("/api/vote", { id, score: "4" });
  assert.deepEqual((await db.query("SELECT score FROM votes ORDER BY score")).rows, [{ score: 2 }, { score: 4 }]);
  assert.equal((await post("/api/vote", { id, score: "9" })).status, 400);
  assert.equal((await get("/?sort=worst&offense=diagonal")).status, 200);

  // Report, then delete.
  await post("/api/report", { id, reason: "That is my car", contact: "a@example.com" });
  assert.ok((await (await get("/admin", admin)).text()).includes("That is my car"));
  await post("/api/admin/review", { id, action: "delete" }, { cookie: admin });
  assert.equal((await get(`/p/${id}`)).status, 404);
  assert.equal((await get(`/photos/${id}`)).status, 404);
  assert.equal((await readdir(dir)).length, 0);
});

test("bad submissions are refused", async () => {
  const count = async () => (await db.query("SELECT count(*)::int AS n FROM posts")).rows[0].n;
  const start = await count();
  const svg = new File(['<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500"/>'], "x.jpg", { type: "image/jpeg" });
  assert.equal((await post("/api/submit", await entry({ photo: svg }))).status, 400);
  assert.equal((await post("/api/submit", await entry({ photo: new File(["nope"], "x.jpg") }))).status, 400);
  assert.equal((await post("/api/submit", await entry({ offense: "toString" }))).status, 400);
  assert.equal((await post("/api/submit", await entry({ caption: "  " }))).status, 400);
  assert.equal((await post("/api/submit", await entry({ photo: new File([Buffer.alloc(16 * 1024 * 1024)], "x.jpg") }))).status, 413);
  assert.equal((await post("/api/submit", await entry(), { origin: "https://evil.example" })).status, 403);
  assert.equal((await post("/api/submit", await entry({ website: "spam" }))).status, 200);
  assert.equal(await count(), start);
});

test("one address can submit five times an hour", async () => {
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await post("/api/submit", await entry(), { from: "10.9.9.9" })).status);
  assert.deepEqual(codes, [200, 200, 200, 200, 200, 429]);
});

test("admin needs a genuine session", async () => {
  assert.equal((await post("/api/admin/login", { password: "wrong" })).headers.get("location"), "/admin/login?error=wrong");
  const forged = `parking_admin=${Date.now() + 1e9}.${"0".repeat(64)}`;
  assert.equal((await get("/admin", forged)).headers.get("location"), "/admin/login");
});
