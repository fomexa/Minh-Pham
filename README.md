# Minh-Pham

## Apps

| App | Folder | Live URL |
|---|---|---|
| The Art of Living (bilingual personal life PWA) | [`the-art-of-living/`](the-art-of-living/) | https://the-art-of-living.fabers.workers.dev (after the Cloudflare setup below) |

## Deployment: GitHub → Cloudflare Workers Builds

Cloudflare's GitHub connection builds and deploys on every push to the default branch. `wrangler.jsonc` (repo root) holds everything: it installs and builds the Vite app, then serves `the-art-of-living/dist` as static assets.

One-time setup in Cloudflare (dash.cloudflare.com → Workers & Pages → Create application → From Git repository → Continue with GitHub → `fomexa/Minh-Pham`):

| Field | Value |
|---|---|
| Project / Worker name | `the-art-of-living` (must equal `"name"` in `wrangler.jsonc`) |
| Build command | *(empty)* |
| Deploy command | `npx wrangler deploy` |
| Root directory / path | `/` |
| Build variables | none (optional: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` to enable sign-in) |

To change the URL, rename the Worker in both places: `wrangler.jsonc` `"name"` and Worker → Settings → General → Name.

Fallbacks (manual, Actions tab): `deploy-cloudflare.yml` (API-token deploy) and `deploy-pages.yml` (GitHub Pages).
