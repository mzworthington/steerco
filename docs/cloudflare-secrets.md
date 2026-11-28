# Cloudflare hosting: secrets checklist

Shared CI/bootstrap tooling lives in [edge-dns](https://github.com/mzworthington/edge-dns) ([reusable Cloudflare CI](https://github.com/mzworthington/edge-dns/blob/main/docs/reusable-cloudflare-ci.md)). This repo keeps thin shims only.

API tokens belong in **Bitwarden** or **GitHub Actions secrets**. Account id, zone id, and the Pages project name are committed in `infra/cloudflare/hosting.yaml`.

## Bootstrap

```bash
export BWS_ACCESS_TOKEN="..."
export BWS_PROJECT_ID="..."

# Site identity (or use a gitignored .env - see .env.example)
export PULUMI_STACK=prod
export DOMAIN=mzworthington.co.uk

gh auth login
pulumi login
setup-cloudflare-hosting
```

`setup-cloudflare-hosting` is the edge-dns command (`cmd` on `PATH`). This repo does not keep a copy.

Then `cd infra/cloudflare && pulumi up`, or merge to `main` for CI.

Public origin is `https://steerco.mzworthington.co.uk` (`SITE_ORIGIN` in `app/src/siteConfig.ts`).

### Existing zone required

The **zone** (`DOMAIN`) must already be active on Cloudflare (managed in edge-dns). Bootstrap only attaches **subdomains** in that zone.

## Secrets / vars

| Key                    | Kind   | Used by                                         |
| ---------------------- | ------ | ----------------------------------------------- |
| `CLOUDFLARE_API_TOKEN` | secret | Wrangler + Pulumi                               |
| `PULUMI_ACCESS_TOKEN`  | secret | Pulumi workflow                                 |
| `POSTHOG_TOKEN`        | secret | Pages build on `main` (PostHog project API key) |

Prefer a **dedicated BWS project** per site. Bootstrap always resolves the zone from `DOMAIN`.

## API token scopes

- Account → **Cloudflare Pages: Edit**
- Account → **Account Settings: Edit** (Web Analytics)
- Zone → **Zone: Read**
- Zone → **DNS: Edit** (custom domains)
- Zone → **Zone Settings: Edit** (Observatory scheduled tests)
