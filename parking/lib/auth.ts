import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { query } from "./db";

const COOKIE = "parking_admin";
const DAYS = 14;

function secret() {
  const s = process.env.SESSION_SECRET ?? "";
  if (s.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters");
  return s;
}

function password() {
  const p = process.env.ADMIN_PASSWORD ?? "";
  if (p.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters");
  return p;
}

export const hmac = (value: string) => createHmac("sha256", secret()).update(value).digest("hex");

const same = (a: string, b: string) => timingSafeEqual(Buffer.from(hmac(a)), Buffer.from(hmac(b)));

export const passwordMatches = (given: string) => same(given, password());

// The password is part of the signature, so changing it signs everyone out.
const sign = (expires: string) => hmac(`admin:${expires}:${password()}`);

export const cookieOptions = {
  httpOnly: true,
  secure: (process.env.SITE_URL ?? "").startsWith("https://"),
  path: "/",
};

export async function signIn() {
  const expires = String(Date.now() + DAYS * 86_400_000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, { ...cookieOptions, sameSite: "strict", maxAge: DAYS * 86_400 });
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const [expires, mac] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return !!mac && same(mac, sign(expires)) && Number(expires) > Date.now();
}

export function clientIp(req: Request) {
  const named = process.env.CLIENT_IP_HEADER;
  if (named) return req.headers.get(named) ?? "unknown";
  // Earlier entries can be made up by the visitor. The last is added by the nearest proxy.
  return req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
}

/** Records one attempt and says whether it is within the limit. Addresses are stored only as hashes. */
export async function allow(req: Request, action: string, limit: number, minutes: number) {
  const key = hmac(`${action}:${clientIp(req)}`);
  await query("DELETE FROM rate_events WHERE at < now() - interval '1 day'");
  await query("INSERT INTO rate_events (key) VALUES ($1)", [key]);
  const [{ n }] = await query<{ n: number }>(
    "SELECT count(*)::int AS n FROM rate_events WHERE key = $1 AND at > now() - make_interval(mins => $2)",
    [key, minutes],
  );
  return n <= limit;
}

/** Refuses form posts sent from other websites. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}

export const go = (to: string) => new Response(null, { status: 303, headers: { Location: to } });

export const isId = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9]{10}$/.test(v);

export const field = (form: FormData, name: string, max: number) => {
  const v = form.get(name);
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";
};
