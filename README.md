# DigitalOcean connector for Claude

The [parking photo site](parking/README.md) in `parking/` is a separate project.

A remote MCP server that lets Claude work with a DigitalOcean account. Add its URL in Claude as a
custom connector and Claude gets tools to look up Droplets, DNS, databases, apps, billing and more,
and optionally to make changes.

The DigitalOcean API token stays on the server. Claude only ever sees the connector URL.

## Tools

Read-only (always on):

| Tool | What it does |
| --- | --- |
| `get_account` | Account email, team, status, limits |
| `list_resources` | Lists one kind: droplets, domains, volumes, snapshots, firewalls, load_balancers, reserved_ips, ssh_keys, databases, apps, kubernetes_clusters, projects, vpcs, alert_policies, regions, sizes (with prices), images |
| `get_droplet` | One Droplet in full, plus its recent actions |
| `list_domain_records` | DNS records of a domain |
| `get_billing` | Balance, month-to-date usage, recent invoices |
| `get_action` | Status of an asynchronous action |
| `api_get` | GET any other `/v2/...` endpoint |

Write (only when `DO_ALLOW_WRITES=true`):

| Tool | What it does |
| --- | --- |
| `droplet_action` | Power on/off, shutdown, reboot, power cycle, snapshot, enable/disable backups |
| `create_droplet` / `delete_droplet` | Create or destroy a Droplet |
| `create_domain_record` / `update_domain_record` / `delete_domain_record` | Manage DNS records |
| `api_write` | POST/PUT/PATCH/DELETE any other `/v2/...` endpoint |

Write tools are marked destructive, so Claude asks for approval before each call unless you choose
"always allow" for that tool.

## Configuration

| Variable | Required | Meaning |
| --- | --- | --- |
| `DIGITALOCEAN_ACCESS_TOKEN` | yes | DigitalOcean API token. A read-only or custom-scoped token is the safest choice. |
| `CONNECTOR_SECRET` | yes | At least 24 random characters. It is part of the connector URL and is the only thing protecting the endpoint. Generate one with `openssl rand -hex 24`. |
| `DO_ALLOW_WRITES` | no | `true` enables the write tools. Default is read-only. |
| `PORT` | no | Default `8080`. |

## Deploy on DigitalOcean App Platform

1. In the DigitalOcean control panel: **Create → App Platform**, pick this GitHub repository and the
   branch that holds this code. It detects the `Dockerfile`. (`.do/app.yaml` is an equivalent spec
   for `doctl apps create --spec .do/app.yaml`; it points at branch `main`.)
2. Set `DIGITALOCEAN_ACCESS_TOKEN` and `CONNECTOR_SECRET` as encrypted environment variables.
3. Choose the smallest instance size (about $5/month) and deploy.
4. Check `https://<your-app>.ondigitalocean.app/healthz` returns `{"ok":true}`.

Any host that runs a Docker container behind HTTPS works the same way.

## Add it to Claude

1. Open <https://claude.ai/customize/connectors> and choose **Add custom connector**.
2. Name: `DigitalOcean`. URL: `https://<your-app>.ondigitalocean.app/mcp/<CONNECTOR_SECRET>`.
3. Leave the OAuth fields empty and save. Start a new conversation and enable the connector.

Treat the URL like a password. To rotate it, change `CONNECTOR_SECRET`, redeploy, and update the
connector URL in Claude.

## Run locally

```bash
npm install
export DIGITALOCEAN_ACCESS_TOKEN=...   # your token
export CONNECTOR_SECRET=$(openssl rand -hex 24)
npm start        # http://localhost:8080/mcp/$CONNECTOR_SECRET
npm test
```
