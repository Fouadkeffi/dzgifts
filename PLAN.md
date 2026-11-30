# Algerian Telecommunications — 24th Anniversary Campaign Site

## Goal and users
A mobile-first, Arabic (RTL) celebration site for Algerie Telecom's 24th anniversary.
Visitors on Algerian mobile networks (Mobilis, Djezzy, Ooredoo) see the 60 GB gift
campaign, enter their phone number, watch a short processing stage, then reach a
dedicated sharing screen where they can share the campaign and track their progress.
"Working" means: a visitor can go landing → phone → processing → sharing, the visit is
stored in Postgres, progress is persisted and survives a reload, and every advertised
link/CTA is live.

## Scope
In scope: the five public screens (landing, phone, processing, sharing, plus the ad
section and footer), Arabic content approved in the brief, three operator cards,
three sponsor cards, real WhatsApp/Messenger/Web Share/copy sharing, 10-step persisted
progress, first-interaction and final-button ad opportunities, OG/Twitter metadata using
the supplied campaign image, deploy notes for Vercel/Netlify/Cloudflare Pages.
Out of scope: real subscriber verification (explicitly not simulated), invented
eligibility rules, expiry dates or activation conditions, admin UI.

## Architecture
- Next.js (App Router) + TypeScript: one deployable app for all three hosts, static pages where possible.
- Tailwind CSS v4 with a single token layer in `app/globals.css`.
- Postgres + Drizzle ORM (serverless-friendly; `DATABASE_URL` from Vault in prod).
- Route handlers under `app/api` validate with zod; no direct DB access from the client.
- Server Components read records; the sharing screen hydrates its persisted progress.
- Auth: none needed — no accounts. Submission id (UUID) is the capability, validated per route.
- Assets: campaign banner copied from the owner attachment to `public/campaign/`;
  official logos live in `public/brand/` (`algerie-telecom`, `mobilis`, `djezzy`,
  `ooredoo`; svg/png/webp all accepted) and are picked up automatically, otherwise a
  neutral text lockup is used (never a redrawn logo).
- Campaign conditions are owner content: `content/campaign-terms.json` holds the
  eligibility text, the activation steps and the end date; the site renders them only
  when present and never writes its own.
- Hosting: Vercel (primary), Netlify, Cloudflare Pages; only `DATABASE_URL` is required.

### Data model
`submissions` — id (uuid), phone_e164 (unique), country_code, created_at, updated_at
`share_progress` — submission_id (pk, fk), steps (0..10), updated_at
`share_events` — id, submission_id, channel (whatsapp|messenger|copy|web_share), step, created_at

### Routes
`/` landing · `/phone` · `/processing` · `/share` · `/24` (campaign short link)
`/api/submissions` (POST, GET list count) · `/api/submissions/[id]` (GET)
`/api/submissions/[id]/progress` (POST)

## Risks and assumptions
- The operator logos in `public/brand/` are the operators' published wordmarks; the owner
  should replace them with their master files (same file names) before launch.
- Campaign eligibility, activation steps and end date are still pending from the owner:
  the site states no rule and no expiry until `content/campaign-terms.json` is filled in.
- Browser popup blockers may refuse the first-interaction ad: a visible manual link is shown.
- Progress counts the visitor's own share actions; it never claims delivery or reading.
- Assumed campaign URL = deployed site URL via `NEXT_PUBLIC_SITE_URL`; without it the app
  falls back to the host's own deployment URL (`VERCEL_*`, `URL`), then localhost.

## Phase 1: End-to-end campaign flow (this run) — complete
Goal: every screen live, visits and progress persisted in Postgres.
- [x] Landing page with banner hero, 60 GB offer, operators section, footer
      (no advertising section: every old ad placement is removed and
      `content/advertising.json` ships an empty `placements` list)
- [x] Phone screen with Algerian-format validation writing a submission to Postgres
- [x] Processing screen reading the stored submission
- [x] Sharing screen with WhatsApp/Messenger/copy, progress below buttons, persisted 0→10
- [x] Ad behaviours (first interaction once per session, final button separate)
- [x] OG/Twitter metadata, RTL polish, responsive audit and production build
Acceptance: a visitor completes landing → phone → processing → share, reloads the share
page and still sees their progress, and all links open their destinations.

## Phase 2: Owner assets and campaign rules — assets, rules wiring, QR done; owner text still open
Goal: replace placeholders with the owner's own brand artwork and campaign conditions.
- [x] Official Algerie Telecom and operator logos in `public/brand/`
      (`algerie-telecom.svg`, `mobilis.svg`, `djezzy.svg`, `ooredoo.svg`; the operators'
      published wordmarks, replaced automatically by the owner's master files of the same name)
- [ ] Official eligibility text, activation steps and end date from the owner
      — site side is ready: `content/campaign-terms.json`; until it is filled the section
      says the conditions are pending official publication and states no rule, step or date
- [x] Share-page QR code and campaign short link
      (`/24` redirect + short link printed with a copy button on the share page;
      `NEXT_PUBLIC_CAMPAIGN_SHORT_URL` overrides it with the owner's own short domain;
      with no public URL configured the link and QR use the request's own host instead of localhost)
- [x] Phone step survives a tap before hydration
      (the form posts natively to `/api/submissions`, which creates the submission and
      303-redirects to `/processing`; a loopback `NEXT_PUBLIC_SITE_URL` yields to the real host)
- [x] Ad network verification worker (`public/sw.js`, 5gvci.com zone 12386868) registers
      once over HTTPS; it renders no ad and opens no window while `placements` is empty
- [x] Social preview uses `public/campaign/anniversary-24-og.jpg` (1200×675 JPEG, ~180 KB)
      instead of the 1.9 MB source PNG; the hero still serves the untouched original
- [x] New-tab links detach with `win.opener = null` after opening (`lib/open-tab.ts`) so a
      successful popup is no longer reported as blocked
Acceptance: real brand assets and verified conditions replace placeholders.
Met for logos, QR and short link; still waiting on the owner for the conditions text, the
activation steps and the end date.

## Phase 3: Operations
- [ ] Submission export (CSV) for campaign reporting
- [ ] Rate limiting and analytics on the funnel
Acceptance: the team can measure and export participation without touching the DB.
