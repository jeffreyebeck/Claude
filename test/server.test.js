import { test } from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { createApp } from "../src/server.js";
import { normalizePath } from "../src/digitalocean.js";

const SECRET = "test-secret-test-secret-test-secret";

// Fake DigitalOcean API: two pages of droplets, records every call.
function fakeFetch(calls) {
  return async (url, init) => {
    url = new URL(url);
    calls.push({ method: init.method, path: url.pathname + url.search, auth: init.headers.Authorization, body: init.body });
    const json = (status, body) => new Response(JSON.stringify(body), { status });
    if (url.pathname === "/v2/droplets" && init.method === "GET") {
      const page = url.searchParams.get("page") || "1";
      const droplet = (id) => ({ id, name: `web-${id}`, status: "active", size_slug: "s-1vcpu-1gb", region: { slug: "nyc3" }, size: { price_monthly: 6 }, networks: { v4: [{ ip_address: "1.2.3.4", type: "public" }] } });
      return page === "1"
        ? json(200, { droplets: [droplet(1)], links: { pages: { next: "https://api.digitalocean.com/v2/droplets?page=2&per_page=200" } } })
        : json(200, { droplets: [droplet(2)], links: {} });
    }
    if (url.pathname === "/v2/forbidden") return json(403, { id: "forbidden", message: "You are not authorized" });
    if (init.method === "DELETE") return new Response(null, { status: 204 });
    return json(200, { ok: true });
  };
}

async function start(opts = {}) {
  const calls = [];
  const app = createApp({ token: "tok", secret: SECRET, fetchImpl: fakeFetch(calls), ...opts });
  const http = await new Promise((r) => { const s = app.listen(0, () => r(s)); });
  const base = `http://127.0.0.1:${http.address().port}`;
  const client = new Client({ name: "test", version: "0" });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp/${SECRET}`)));
  return { calls, base, client, close: async () => { await client.close(); http.close(); } };
}

const parse = (r) => JSON.parse(r.content[0].text);

test("read-only by default: no write tools", async () => {
  const s = await start();
  const names = (await s.client.listTools()).tools.map((t) => t.name);
  assert.deepEqual(names.sort(), ["api_get", "get_account", "get_action", "get_billing", "get_droplet", "list_domain_records", "list_resources"]);
  await s.close();
});

test("write tools appear with allowWrites and are annotated", async () => {
  const s = await start({ allowWrites: true });
  const tools = (await s.client.listTools()).tools;
  const del = tools.find((t) => t.name === "delete_droplet");
  assert.equal(del.annotations.destructiveHint, true);
  assert.equal(tools.find((t) => t.name === "list_resources").annotations.readOnlyHint, true);
  const r = await s.client.callTool({ name: "delete_droplet", arguments: { droplet_id: 7 } });
  assert.deepEqual(parse(r), { deleted: true, droplet_id: 7 });
  assert.equal(s.calls.at(-1).method, "DELETE");
  await s.close();
});

test("list_resources paginates, summarizes and sends the token", async () => {
  const s = await start();
  const out = parse(await s.client.callTool({ name: "list_resources", arguments: { kind: "droplets" } }));
  assert.equal(out.count, 2);
  assert.deepEqual(out.items.map((d) => d.name), ["web-1", "web-2"]);
  assert.equal(out.items[0].price_monthly, 6);
  assert.equal(s.calls[0].auth, "Bearer tok");
  await s.close();
});

test("api errors come back as tool errors, bad paths are refused", async () => {
  const s = await start();
  const r = await s.client.callTool({ name: "api_get", arguments: { path: "/v2/forbidden" } });
  assert.equal(r.isError, true);
  assert.match(r.content[0].text, /403/);
  const before = s.calls.length;
  const bad = await s.client.callTool({ name: "api_get", arguments: { path: "//evil.example/v2/x" } });
  assert.equal(bad.isError, true);
  assert.equal(s.calls.length, before);
  await s.close();
});

test("wrong secret gets 404, health check is open", async () => {
  const s = await start();
  const res = await fetch(`${s.base}/mcp/wrong`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
  assert.equal(res.status, 404);
  assert.equal((await fetch(`${s.base}/healthz`)).status, 200);
  await s.close();
});

test("normalizePath keeps requests on the API", () => {
  assert.throws(() => normalizePath("/v1/x"));
  assert.throws(() => normalizePath("/v2/../../etc"));
  assert.throws(() => normalizePath("https://evil.example/v2/x"));
  assert.equal(normalizePath("/v2/droplets?page=2").search, "?page=2");
});

test("refuses to start without a strong secret", () => {
  assert.throws(() => createApp({ token: "t", secret: "short" }));
  assert.throws(() => createApp({ secret: SECRET }));
});
