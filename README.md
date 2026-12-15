# Minh-Pham

## Apps

| App | Folder | Hosting |
|---|---|---|
| The Art of Living (bilingual personal life PWA) | [`the-art-of-living/`](the-art-of-living/) | Cloudflare Workers: `https://the-art-of-living.<your-subdomain>.workers.dev` |

## Deployment (Cloudflare Workers)

Every push that touches `the-art-of-living/` runs `.github/workflows/deploy-cloudflare.yml`: it builds the Vite app and runs `wrangler deploy` (config: `the-art-of-living/wrangler.jsonc`).

One-time setup, in **Settings → Secrets and variables → Actions → Secrets**:

| Secret | Where to get it |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare dashboard → My Profile → API Tokens → Create Token → template **Edit Cloudflare Workers** |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard → Workers & Pages → Account ID (right sidebar) |

GitHub Pages is kept as a manual alternative (`deploy-pages.yml`).
