// Minimal DigitalOcean API v2 client: auth, pagination, rate-limit retry.

const API_BASE = "https://api.digitalocean.com";
const MAX_PAGES = 10; // 10 x 200 items is plenty for one answer
const PER_PAGE = 200;

export class DigitalOceanError extends Error {
  constructor(status, message, id) {
    super(message);
    this.status = status;
    this.id = id;
  }
}

/** Only /v2/... paths on the DigitalOcean API are ever requested. */
export function normalizePath(path) {
  if (typeof path !== "string" || !path.startsWith("/v2/")) {
    throw new DigitalOceanError(400, 'Path must start with "/v2/".');
  }
  const url = new URL(path, API_BASE);
  if (url.origin !== API_BASE || !url.pathname.startsWith("/v2/")) {
    throw new DigitalOceanError(400, "Path must stay on the DigitalOcean API.");
  }
  return url;
}

export function createClient({ token, fetchImpl = fetch }) {
  async function request(method, path, body) {
    const url = path instanceof URL ? path : normalizePath(path);
    for (let attempt = 0; ; attempt++) {
      const res = await fetchImpl(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "User-Agent": "digitalocean-claude-connector",
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      if (res.status === 429 && attempt < 2) {
        const wait = Math.min(Number(res.headers.get("retry-after")) || 2, 10);
        await new Promise((r) => setTimeout(r, wait * 1000));
        continue;
      }
      const text = await res.text();
      let data = null;
      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          data = { raw: text };
        }
      }
      if (!res.ok) {
        throw new DigitalOceanError(
          res.status,
          data?.message || `DigitalOcean returned HTTP ${res.status}`,
          data?.id,
        );
      }
      return data ?? { ok: true, status: res.status };
    }
  }

  /** GET every page of a list endpoint and return the merged array under `key`. */
  async function list(path, key) {
    const url = normalizePath(path);
    if (!url.searchParams.has("per_page")) url.searchParams.set("per_page", PER_PAGE);
    const items = [];
    let truncated = false;
    let next = url;
    for (let page = 0; next; page++) {
      if (page >= MAX_PAGES) {
        truncated = true;
        break;
      }
      const data = await request("GET", next);
      items.push(...(data[key] ?? []));
      const nextLink = data.links?.pages?.next;
      next = nextLink ? normalizePath(new URL(nextLink).pathname + new URL(nextLink).search) : null;
    }
    return { items, truncated };
  }

  return { request, list };
}
