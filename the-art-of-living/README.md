# THE ART OF LIVING

A private, bilingual (Vietnamese / English) personal life operating system. The first implementation is a responsive Progressive Web App foundation with a Supabase-ready private data layer and a server-side AI Life Coach endpoint.

## Product principles

- **Private by default:** personal records belong to one authenticated user; PostgreSQL Row Level Security (RLS) enforces ownership.
- **Bilingual end-to-end:** UI, coach language, session metadata, and journal language support `vi` and `en`.
- **Thoughtful, not agreeable:** the coach separates facts, assumptions, opinions, and uncertainty; it can question unsupported assumptions.
- **No client secrets:** OpenAI credentials stay in Supabase Edge Function secrets. The browser only receives the Supabase anon key.

## Stack

- React 19 + TypeScript + Vite
- Supabase Auth + PostgreSQL + RLS
- Supabase Edge Functions for server-side AI requests
- OpenAI API called only from the Edge Function

## Run locally

```bash
cp .env.example .env
npm install
npm run dev
```

Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env` to enable email magic-link authentication. Without them, the UI runs in local preview mode.

## Set up the private cloud database

1. Create a Supabase project in an account you control.
2. Copy the project URL and anon/public key into `.env`.
3. Install the Supabase CLI and link this folder to the project.
4. Apply the migration: `supabase db push`.
5. Configure Auth → URL Configuration with your local and production redirect URLs.
6. Configure email delivery / SMTP before relying on magic links in production.

The migration creates `life_profiles`, `beliefs`, `principles`, `journal_entries`, `learning_progress`, `goals`, `habits`, `habit_logs`, `coach_sessions`, and `coach_messages`. Every table has RLS enabled and an owner-only policy tied to `auth.uid()`.

## Enable the AI Life Coach

Set server-side Supabase Function secrets (never put these in `VITE_` variables):

```bash
supabase secrets set OPENAI_API_KEY=... OPENAI_MODEL=gpt-4.1-mini APP_ORIGIN=https://your-app.example
supabase functions deploy coach
```

The Edge Function validates the signed-in Supabase user, accepts one message and one of four coach modes (`teacher`, `socratic`, `strategist`, `companion`), and calls the OpenAI API server-side. The current UI includes the coach-mode selector and prompt composer; the next integration step is wiring the composer to `supabase.functions.invoke('coach', ...)` and persisting session/message rows.

## Security checklist before real personal use

- Keep the Supabase project private; never expose a service-role key to the browser.
- Verify RLS policies in Supabase SQL editor using two separate test users.
- Configure allowed redirect URLs and a production `APP_ORIGIN`.
- Add rate limiting / abuse controls to the Edge Function before public exposure.
- Decide data retention, export, and account deletion behavior before importing sensitive journal history.
- Do not send the full journal or profile to the model by default; retrieve only context the user explicitly chooses to include.
- Add backups and periodically test restore.

## Current implementation status

- [x] Editorial responsive PWA shell and navigation
- [x] Vietnamese / English UI switch
- [x] AI Life Coach modes and bilingual system prompts
- [x] Supabase Auth client integration (email OTP / magic link)
- [x] Private PostgreSQL schema and RLS policies
- [x] Server-side Edge Function skeleton for OpenAI requests
- [ ] Persist profile, principles, goals, habits, journal, and coach transcripts from UI
- [ ] Connect coach composer to Edge Function and store messages
- [x] Add PWA manifest, service worker shell cache, and app icon
- [ ] Add automated tests and production deployment pipeline

## Deployment (Cloudflare Workers)

`.github/workflows/deploy-cloudflare.yml` (repository root) builds the app and runs `wrangler deploy` on every push. Wrangler config: `wrangler.jsonc` (static assets from `dist/`, single-page-app fallback).

- One-time: add the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets (see the root README).
- Manual deploy from your computer: `npx wrangler login`, then `npm run deploy`.
- Optional: add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as repository **Variables** to enable sign-in on the live site, and add the workers.dev URL to Supabase Auth → URL Configuration → Redirect URLs.
- The Supabase database, Edge Function and OpenAI key are not deployed by this workflow; see the sections above.
- GitHub Pages alternative: `deploy-pages.yml` (manual run; builds with `BASE_PATH=/<repo-name>/`).
