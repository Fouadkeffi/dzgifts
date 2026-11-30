# اتصالات الجزائر — الذكرى الرابعة والعشرون

Arabic-first (RTL) campaign site for the 24th anniversary of Algerie Telecom: the
60 GB gift landing page, a phone-number step, a processing screen, and a separate
sharing screen with a persisted 10-step progress counter.

Built with Next.js 16 (App Router), React 19, TypeScript, Drizzle ORM and Postgres.

## Screens

| Route | Purpose |
| --- | --- |
| `/` | Hero with the official campaign image, 60 GB offer, the three operators, steps and conditions, footer |
| `/phone` | Phone number only — DZ prefix, Algerian-format validation |
| `/processing?id=…` | Waiting message, then the stage result; never simulates subscriber verification |
| `/share?id=…` | Progress card first, then WhatsApp, Messenger and copy-link, then the congratulations card at 10/10, the QR section and the final sponsor button |

The site carries one sponsor destination behind the final button only
(`finalCta` in `content/advertising.json`); it renders no sponsor cards, no first-click
trigger and no other advertising link.

## Run locally

```bash
npm install
createdb algerie_telecom            # or point DATABASE_URL at any Postgres
cp .env.example .env.local          # then edit the values
npm run db:migrate
npm run dev                         # http://localhost:3000
```

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres connection string (use the pooled URL on serverless hosts) |
| `NEXT_PUBLIC_SITE_URL` | production | Public https origin of the campaign. Used for the share links; the root layout falls back to the request host for canonical, `og:url` and an absolute `og:image`, so a preview deployment still emits reachable preview URLs |
| `NEXT_PUBLIC_CAMPAIGN_SHORT_URL` | no | The owner's own campaign short link (e.g. `https://at.dz/24`). When empty, the site's built-in `/24` is used |
| `NEXT_PUBLIC_MESSENGER_APP_ID` | no | Meta app id. When set, the Messenger button opens Meta's send dialog; without it the button uses the native share sheet, then copies the message |

Only these values are needed; no secret reaches the browser beyond the public site URL.
Set `NEXT_PUBLIC_SITE_URL` before launch, otherwise the short link and QR code point at
whatever host the build saw.

## Database

Migrations live in `drizzle/` and are committed.

```bash
npm run db:generate   # after editing db/schema.ts
npm run db:migrate    # applies pending migrations to DATABASE_URL
```

Tables: `submissions` (one row per phone number, unique), `share_progress`
(0–10 steps per submission), `share_events` (audit trail of share actions).

## Deploy

**Vercel (recommended)** — push the repository, import it, add `DATABASE_URL` and
`NEXT_PUBLIC_SITE_URL`, then deploy. Run `npm run db:migrate` once against the
production database (locally with the production URL, or from CI).

**Netlify** — Next.js runtime is detected automatically; set the same two variables
in Site settings › Environment, then run `npm run db:migrate` against the production
database. Publish directory is `.next` (handled by the adapter).

**Cloudflare Pages** — framework preset “Next.js”, build command `npm run build`,
add the two variables, and use a Postgres provider reachable over TLS (Neon,
Supabase, RDS). Pages runs the app on Workers: the `postgres` driver is used with
`prepare: false`, which works with pooled connections.

No build or runtime dependency on ML AI Code exists; the site is a plain Next.js
application.

### Owner-supplied assets

- Campaign image: `public/campaign/anniversary-24.png` (the attached official banner, unaltered).
- Social preview: `public/campaign/anniversary-24-og.jpg`, the same artwork resized to
  1200×675 and saved as a progressive JPEG (~180 KB) for `og:image`/Twitter cards.
  Regenerate it after replacing the banner:
  `convert public/campaign/anniversary-24.png -resize '1200x675!' -strip -quality 82 public/campaign/anniversary-24-og.jpg`
- Company logo: `public/brand/algerie-telecom.svg` (also `.png`/`.webp`/`.jpg`), shown on a
  white plate in the header and footer. Replace the file with the owner's master artwork
  (same name) and nothing else changes.
- Operator logos: `public/brand/mobilis.svg`, `djezzy.svg`, `ooredoo.svg` — the operators'
  published wordmarks, matched by the operator `id` in `lib/campaign.ts`. Delete or replace
  a file and that card falls back to its text name; a logo is never redrawn.

### Campaign rules

The site publishes no eligibility rule, activation step or end date of its own. They live
in `content/campaign-terms.json`, which the owner fills in:

```json
{
  "eligibility": "…official eligibility text, word for word…",
  "activationSteps": ["…step 1…", "…step 2…"],
  "endsAt": "2026-12-31",
  "officialSource": "https://www.algerietelecom.dz/…"
}
```

`endsAt` is an ISO date and is printed in Arabic (`31 ديسمبر 2026`). While the file is empty
the landing page shows a neutral notice that the conditions are pending official
publication — it never invents a rule, a step or a deadline.

The landing page is prerendered, so the file is read during the build: edit it, then rebuild
(or redeploy) for the conditions to appear.

### Share page: QR code and short link

- The share page renders a QR code (server-side, no QR library in the browser) for the
  campaign short link, next to the printed short link with a copy button.
- `/24` is the built-in short link: a 307 redirect to the landing page, built from the
  forwarded host so it works behind Vercel/Netlify proxies.
- Point it at the owner's domain by setting `NEXT_PUBLIC_CAMPAIGN_SHORT_URL`; no reprint
  needed if the short link is later repointed.

## Ads behaviour

The site carries one sponsor link, behind the final button only. All advertising lives in
one file, `content/advertising.json`:

```json
{
  "placements": [],
  "finalCta": {
    "label": "اكتشف عروضاً إضافية",
    "disclosure": "إعلان من أحد شركائنا",
    "url": "https://uplcm.com/4/12387060"
  },
  "verification": { "enabled": true, "provider": "5gvci.com", "zoneId": 12386868, "serviceWorkerPath": "/sw.js" }
}
```

- `placements: []` renders no sponsor section and attaches no click handler at all.
  Adding entries (id, label, title, description, url, icon) turns the “العروض الإعلانية”
  section and the two click opportunities back on; no other file changes.
- The first click on any button or link opens placement 1 once per browser session
  (`sessionStorage`, key `at24:first-ad`); a blocked popup shows a dismissible manual
  link. Placement links carry `data-no-ad` so they never double-open.
- `finalCta` is a separate destination. At 10/10 the final green button
  «احصل على 60GB مجانا» navigates straight to `finalCta.url` on click — no loading
  screen, no second button. The link is never used by the first-click opportunity,
  the landing page, the phone page or the share buttons.
  With no `finalCta` the final button links back to the landing page instead.
- Adult, gambling, deceptive-download and malicious-redirect filtering is configured in
  the advertising network's dashboard; this repository cannot guarantee third-party
  creative quality on its own.

### Advertising-network verification (5gvci.com, zone 12386868)

- `public/sw.js` is the provider's service worker at the origin root: it sets
  `self.options = { domain, zoneId }`, then `importScripts` the provider's script.
- `components/network-verification.tsx` registers it once per page load over HTTPS and
  logs a failed or blocked registration instead of breaking the page.
- Verification loads no placement and opens no window; it is independent of the
  advertising configuration above.
- The provider confirms verification on its side. Do not switch `verification.enabled`
  off while the review is pending.

## Checks

```bash
npm run typecheck
npm run build
```

Phase 2 and 3 of `PLAN.md` cover official assets/conditions and campaign reporting.
