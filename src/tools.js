import { z } from "zod";
import { DigitalOceanError } from "./digitalocean.js";

// kind -> [list path, response key, optional summarizer]
const RESOURCES = {
  droplets: ["/v2/droplets", "droplets", summarizeDroplet],
  domains: ["/v2/domains", "domains", (d) => ({ name: d.name, ttl: d.ttl })],
  volumes: ["/v2/volumes", "volumes"],
  snapshots: ["/v2/snapshots", "snapshots"],
  firewalls: ["/v2/firewalls", "firewalls"],
  load_balancers: ["/v2/load_balancers", "load_balancers"],
  reserved_ips: ["/v2/reserved_ips", "reserved_ips"],
  ssh_keys: ["/v2/account/keys", "ssh_keys", (k) => ({ id: k.id, name: k.name, fingerprint: k.fingerprint })],
  databases: ["/v2/databases", "databases", summarizeDatabase],
  apps: ["/v2/apps", "apps", summarizeApp],
  kubernetes_clusters: ["/v2/kubernetes/clusters", "kubernetes_clusters"],
  projects: ["/v2/projects", "projects"],
  vpcs: ["/v2/vpcs", "vpcs"],
  alert_policies: ["/v2/monitoring/alerts", "policies"],
  regions: ["/v2/regions", "regions", (r) => ({ slug: r.slug, name: r.name, available: r.available })],
  sizes: [
    "/v2/sizes",
    "sizes",
    (s) => ({
      slug: s.slug,
      vcpus: s.vcpus,
      memory_mb: s.memory,
      disk_gb: s.disk,
      transfer_tb: s.transfer,
      price_monthly: s.price_monthly,
      available: s.available,
      regions: s.regions,
    }),
  ],
  images: ["/v2/images?type=distribution", "images", (i) => ({ id: i.id, slug: i.slug, name: i.name, distribution: i.distribution })],
};

function summarizeDroplet(d) {
  const ips = (v) => (d.networks?.[v] ?? []).map((n) => `${n.ip_address} (${n.type})`);
  return {
    id: d.id,
    name: d.name,
    status: d.status,
    region: d.region?.slug,
    size: d.size_slug,
    vcpus: d.vcpus,
    memory_mb: d.memory,
    disk_gb: d.disk,
    price_monthly: d.size?.price_monthly,
    image: d.image?.slug || d.image?.name,
    ipv4: ips("v4"),
    ipv6: ips("v6"),
    backups_enabled: (d.features ?? []).includes("backups"),
    volume_ids: d.volume_ids,
    tags: d.tags,
    created_at: d.created_at,
  };
}

function summarizeDatabase(d) {
  return {
    id: d.id,
    name: d.name,
    engine: d.engine,
    version: d.version,
    status: d.status,
    region: d.region,
    size: d.size,
    num_nodes: d.num_nodes,
    created_at: d.created_at,
  };
}

function summarizeApp(a) {
  return {
    id: a.id,
    name: a.spec?.name,
    region: a.region?.slug,
    live_url: a.live_url,
    tier: a.tier_slug,
    phase: a.active_deployment?.phase,
    updated_at: a.updated_at,
  };
}

const ok = (value) => ({ content: [{ type: "text", text: JSON.stringify(value, null, 2) }] });

function fail(err) {
  let text = err?.message || String(err);
  if (err instanceof DigitalOceanError) {
    if (err.status === 401) text = "DigitalOcean rejected the API token (401). The token on the connector server is invalid or revoked.";
    else if (err.status === 403) text = `DigitalOcean refused this request (403): ${err.message}. The API token probably lacks the scope for it.`;
    else text = `DigitalOcean API error ${err.status}: ${err.message}`;
  }
  return { isError: true, content: [{ type: "text", text }] };
}

/**
 * Register the DigitalOcean tools on an McpServer.
 * Write tools are only registered when allowWrites is true.
 */
export function registerTools(server, client, { allowWrites = false } = {}) {
  const tool = (name, config, handler) =>
    server.registerTool(name, config, async (args) => {
      try {
        return ok(await handler(args ?? {}));
      } catch (err) {
        return fail(err);
      }
    });

  const read = { readOnlyHint: true, openWorldHint: true };
  const write = { readOnlyHint: false, destructiveHint: false, openWorldHint: true };
  const destructive = { readOnlyHint: false, destructiveHint: true, openWorldHint: true };

  // ---------- read tools ----------

  tool(
    "get_account",
    {
      title: "Get account",
      description: "DigitalOcean account details: email, team, status and resource limits.",
      inputSchema: {},
      annotations: read,
    },
    async () => (await client.request("GET", "/v2/account")).account,
  );

  tool(
    "list_resources",
    {
      title: "List resources",
      description:
        "List all resources of one kind in the DigitalOcean account. Droplets, databases, apps, sizes, " +
        "regions and images come back as compact summaries; use get_droplet or api_get for full detail. " +
        "Use kind=sizes for current prices.",
      inputSchema: {
        kind: z.enum(Object.keys(RESOURCES)).describe("Which kind of resource to list"),
        tag_name: z.string().optional().describe("Only for droplets and volumes: filter by tag"),
      },
      annotations: read,
    },
    async ({ kind, tag_name }) => {
      let [path, key, summarize] = RESOURCES[kind];
      if (tag_name && (kind === "droplets" || kind === "volumes")) {
        path += `?tag_name=${encodeURIComponent(tag_name)}`;
      }
      const { items, truncated } = await client.list(path, key);
      return { kind, count: items.length, truncated, items: summarize ? items.map(summarize) : items };
    },
  );

  tool(
    "get_droplet",
    {
      title: "Get Droplet",
      description: "Full details of one Droplet, plus its 10 most recent actions (reboots, snapshots, resizes...).",
      inputSchema: { droplet_id: z.number().int().describe("Droplet ID") },
      annotations: read,
    },
    async ({ droplet_id }) => {
      const [d, a] = await Promise.all([
        client.request("GET", `/v2/droplets/${droplet_id}`),
        client.request("GET", `/v2/droplets/${droplet_id}/actions?per_page=10`),
      ]);
      return { droplet: d.droplet, recent_actions: a.actions };
    },
  );

  tool(
    "list_domain_records",
    {
      title: "List DNS records",
      description: "All DNS records of a domain hosted on DigitalOcean DNS.",
      inputSchema: {
        domain: z.string().describe("Domain name, e.g. example.com"),
        type: z.string().optional().describe("Optional record type filter, e.g. A, CNAME, MX, TXT"),
      },
      annotations: read,
    },
    async ({ domain, type }) => {
      const q = type ? `?type=${encodeURIComponent(type)}` : "";
      const { items, truncated } = await client.list(`/v2/domains/${encodeURIComponent(domain)}/records${q}`, "domain_records");
      return { domain, count: items.length, truncated, records: items };
    },
  );

  tool(
    "get_billing",
    {
      title: "Get billing",
      description: "Current balance, month-to-date usage and the most recent invoices.",
      inputSchema: {},
      annotations: read,
    },
    async () => {
      const [balance, invoices] = await Promise.all([
        client.request("GET", "/v2/customers/my/balance"),
        client.request("GET", "/v2/customers/my/invoices?per_page=12"),
      ]);
      return { balance, invoice_preview: invoices.invoice_preview, invoices: invoices.invoices };
    },
  );

  tool(
    "get_action",
    {
      title: "Get action status",
      description: "Status of an asynchronous action (in-progress, completed or errored). Use it to follow up on droplet_action.",
      inputSchema: { action_id: z.number().int().describe("Action ID") },
      annotations: read,
    },
    async ({ action_id }) => (await client.request("GET", `/v2/actions/${action_id}`)).action,
  );

  tool(
    "api_get",
    {
      title: "Raw API GET",
      description:
        "Read-only GET against any DigitalOcean API v2 endpoint not covered by the other tools " +
        "(e.g. /v2/droplets/123/backups, /v2/monitoring/metrics/..., /v2/apps/{id}/deployments). " +
        "Path must start with /v2/ and may include a query string.",
      inputSchema: { path: z.string().describe('API path starting with "/v2/"') },
      annotations: read,
    },
    async ({ path }) => client.request("GET", path),
  );

  if (!allowWrites) return;

  // ---------- write tools ----------

  tool(
    "droplet_action",
    {
      title: "Run Droplet action",
      description:
        "Run an action on a Droplet. power_off, shutdown, reboot and power_cycle cause downtime. " +
        "snapshot creates a billable snapshot (per GB-month). Returns an action to poll with get_action.",
      inputSchema: {
        droplet_id: z.number().int().describe("Droplet ID"),
        type: z
          .enum(["power_on", "power_off", "shutdown", "reboot", "power_cycle", "snapshot", "enable_backups", "disable_backups"])
          .describe("Action to run"),
        snapshot_name: z.string().optional().describe("Name for the snapshot (type=snapshot only)"),
      },
      annotations: destructive,
    },
    async ({ droplet_id, type, snapshot_name }) => {
      const body = { type };
      if (type === "snapshot" && snapshot_name) body.name = snapshot_name;
      return (await client.request("POST", `/v2/droplets/${droplet_id}/actions`, body)).action;
    },
  );

  tool(
    "create_droplet",
    {
      title: "Create Droplet",
      description:
        "Create a new Droplet. Billing starts immediately; check the price with list_resources kind=sizes " +
        "and confirm with the user first.",
      inputSchema: {
        name: z.string().describe("Hostname for the Droplet"),
        region: z.string().describe("Region slug, e.g. nyc3"),
        size: z.string().describe("Size slug, e.g. s-1vcpu-1gb"),
        image: z.union([z.string(), z.number()]).describe("Image slug or ID, e.g. ubuntu-24-04-x64"),
        ssh_keys: z.array(z.union([z.string(), z.number()])).optional().describe("SSH key IDs or fingerprints"),
        backups: z.boolean().optional().describe("Enable weekly backups (extra cost)"),
        monitoring: z.boolean().optional().describe("Install the monitoring agent"),
        tags: z.array(z.string()).optional(),
        user_data: z.string().optional().describe("cloud-init user data"),
      },
      annotations: write,
    },
    async (args) => (await client.request("POST", "/v2/droplets", args)).droplet,
  );

  tool(
    "delete_droplet",
    {
      title: "Delete Droplet",
      description:
        "Permanently destroy a Droplet and its local disk. Irreversible. Offer a snapshot first and get " +
        "explicit confirmation naming the Droplet.",
      inputSchema: { droplet_id: z.number().int().describe("Droplet ID") },
      annotations: destructive,
    },
    async ({ droplet_id }) => {
      await client.request("DELETE", `/v2/droplets/${droplet_id}`);
      return { deleted: true, droplet_id };
    },
  );

  const recordFields = {
    type: z.string().describe("Record type: A, AAAA, CNAME, MX, TXT, NS, SRV, CAA"),
    name: z.string().describe('Host name relative to the domain; "@" for the root'),
    data: z.string().describe("Record value (IP address, target host, text...)"),
    ttl: z.number().int().optional().describe("TTL in seconds"),
    priority: z.number().int().optional().describe("Priority (MX and SRV)"),
    port: z.number().int().optional().describe("Port (SRV)"),
    weight: z.number().int().optional().describe("Weight (SRV)"),
    flags: z.number().int().optional().describe("Flags (CAA)"),
    tag: z.string().optional().describe("Tag (CAA)"),
  };

  tool(
    "create_domain_record",
    {
      title: "Create DNS record",
      description: "Add a DNS record to a domain hosted on DigitalOcean DNS.",
      inputSchema: { domain: z.string().describe("Domain name"), ...recordFields },
      annotations: write,
    },
    async ({ domain, ...record }) =>
      (await client.request("POST", `/v2/domains/${encodeURIComponent(domain)}/records`, record)).domain_record,
  );

  tool(
    "update_domain_record",
    {
      title: "Update DNS record",
      description: "Change fields of an existing DNS record. Only the fields given are changed.",
      inputSchema: {
        domain: z.string().describe("Domain name"),
        record_id: z.number().int().describe("Record ID from list_domain_records"),
        ...Object.fromEntries(Object.entries(recordFields).map(([k, v]) => [k, v.optional()])),
      },
      annotations: destructive,
    },
    async ({ domain, record_id, ...changes }) =>
      (await client.request("PATCH", `/v2/domains/${encodeURIComponent(domain)}/records/${record_id}`, changes)).domain_record,
  );

  tool(
    "delete_domain_record",
    {
      title: "Delete DNS record",
      description: "Delete a DNS record. This can take a site or mail offline.",
      inputSchema: {
        domain: z.string().describe("Domain name"),
        record_id: z.number().int().describe("Record ID from list_domain_records"),
      },
      annotations: destructive,
    },
    async ({ domain, record_id }) => {
      await client.request("DELETE", `/v2/domains/${encodeURIComponent(domain)}/records/${record_id}`);
      return { deleted: true, domain, record_id };
    },
  );

  tool(
    "api_write",
    {
      title: "Raw API write",
      description:
        "POST, PUT, PATCH or DELETE against any DigitalOcean API v2 endpoint not covered by the other tools. " +
        "Can create billable resources or destroy data: state exactly what will happen and get the user's " +
        "confirmation before calling.",
      inputSchema: {
        method: z.enum(["POST", "PUT", "PATCH", "DELETE"]),
        path: z.string().describe('API path starting with "/v2/"'),
        body: z.record(z.string(), z.any()).optional().describe("JSON request body"),
      },
      annotations: destructive,
    },
    async ({ method, path, body }) => client.request(method, path, body),
  );
}
