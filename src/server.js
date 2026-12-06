import { timingSafeEqual, createHash } from "node:crypto";
import express from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createClient } from "./digitalocean.js";
import { registerTools } from "./tools.js";

const INSTRUCTIONS =
  "Tools for the user's real DigitalOcean account. Read freely. Before any change, look up the current " +
  "state, tell the user exactly what will change, what it costs per month and whether it causes downtime " +
  "or is irreversible, and wait for a clear yes. Get prices from list_resources kind=sizes, not from memory.";

const sha = (s) => createHash("sha256").update(String(s)).digest();
const safeEqual = (a, b) => timingSafeEqual(sha(a), sha(b));

export function createApp({ token, secret, allowWrites = false, fetchImpl } = {}) {
  if (!token) throw new Error("DIGITALOCEAN_ACCESS_TOKEN is not set");
  if (!secret || secret.length < 24) throw new Error("CONNECTOR_SECRET must be set to at least 24 random characters");

  const client = createClient({ token, fetchImpl });
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "1mb" }));

  app.get("/healthz", (_req, res) => res.json({ ok: true }));

  // The secret is part of the connector URL: https://host/mcp/<CONNECTOR_SECRET>
  app.all("/mcp/:secret", async (req, res) => {
    if (!safeEqual(req.params.secret, secret)) {
      return res.status(404).json({ error: "Not found" });
    }
    if (req.method !== "POST") {
      // Stateless server: no SSE stream to open, no session to delete.
      return res.status(405).set("Allow", "POST").json({
        jsonrpc: "2.0",
        error: { code: -32000, message: "Method not allowed." },
        id: null,
      });
    }
    try {
      const server = new McpServer({ name: "digitalocean", version: "1.0.0" }, { instructions: INSTRUCTIONS });
      registerTools(server, client, { allowWrites });
      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
      res.on("close", () => {
        transport.close();
        server.close();
      });
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (err) {
      console.error("MCP request failed:", err?.message);
      if (!res.headersSent) {
        res.status(500).json({ jsonrpc: "2.0", error: { code: -32603, message: "Internal server error" }, id: null });
      }
    }
  });

  app.use((_req, res) => res.status(404).json({ error: "Not found" }));
  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const allowWrites = process.env.DO_ALLOW_WRITES === "true";
  const app = createApp({
    token: process.env.DIGITALOCEAN_ACCESS_TOKEN,
    secret: process.env.CONNECTOR_SECRET,
    allowWrites,
  });
  const port = Number(process.env.PORT) || 8080;
  app.listen(port, () => {
    console.log(`DigitalOcean connector listening on :${port} (${allowWrites ? "read + write" : "read-only"})`);
  });
}
