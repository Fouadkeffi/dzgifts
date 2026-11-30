# النشر على استضافة Northwest — Deployment guide

This archive contains the complete campagne website: source code, assets, configuration,
a production build and this guide.

```
algerie-telecom-24/
├── app/ components/ lib/ content/ db/ drizzle/   source code
├── public/                                      images, logos, icons, share image
├── server-bundle/                               ready-to-run production server
├── DEPLOYMENT.md                                this file
├── README.md                                    project notes
├── package.json / package-lock.json
├── .env.example
└── next.config.ts, tsconfig.json, drizzle.config.ts
```

## What the site needs

| Requirement | Why |
| --- | --- |
| Node.js 20 or newer | the site is a Next.js application with server routes |
| PostgreSQL 14+ | the phone step and the 10-step sharing progress are stored in a database |
| Two environment variables | `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL` |

`DATABASE_URL` example: `postgres://USER:PASSWORD@HOST:5432/DATABASE`.
If the Northwest plan only offers MySQL, create a free PostgreSQL database elsewhere
(Neon, Supabase, Railway) and paste its connection string — the site only needs the URL.

`NEXT_PUBLIC_SITE_URL` must be the public https address of the site, e.g.
`https://campaign.example.dz`. It is used for the WhatsApp/Messenger share links and
the QR code; social previews fall back to the request host automatically.

## Option A — ready-made server bundle (fastest on cPanel)

1. In cPanel open **Setup Node.js App → Create application**.
2. Application root: the folder you upload to, e.g. `campagne24`.
3. Application startup file: `server.js` (it lives inside `server-bundle/`, so upload
   the *contents* of `server-bundle/` into the application root: `server.js`,
   `package.json`, `node_modules/`, `.next/`, `public/`).
4. Node version: 20 or 22. Application mode: Production.
5. Add the environment variables in the same screen (`DATABASE_URL`,
   `NEXT_PUBLIC_SITE_URL`, and `NODE_ENV=production`).
6. Press **Run JS script** → `npm run db:migrate` once, to create the tables.
7. Restart the application and open the domain.

The bundle listens on the `PORT` the panel assigns and serves every route
(`/`, `/phone`, `/processing`, `/share`, `/24`, `/api/...`) from one Node process —
no extra rewrite rules are needed.

## Option B — build from source on the server (or on your computer first)

```bash
npm ci                  # installs the locked dependencies
npm run db:migrate      # creates the tables in DATABASE_URL
npm run build           # production build
npm start               # serves it on PORT (default 3000)
```

Upload the whole folder over SFTP/File Manager when the host has SSH access, or build
locally and upload the resulting `.next/` folder plus `public/`, `package.json`,
`package-lock.json` and `node_modules/`.

Behind Apache/Passenger on cPanel, point the application URL to the Node app and let
Passenger proxy it; static-file rewrites are not required.

## If the plan is static hosting only (no Node.js)

This website cannot run on static-only hosting: the phone step, the progress counter,
the QR short link and the share endpoints are server routes backed by PostgreSQL.
On a static-only plan the pages would load but submitting a phone number and the
progress bar would fail. Use the Node.js app option above, or deploy to Vercel/Netlify
and point the domain there.

## After uploading — 2-minute check

1. `/` shows the hero, the 60 GB offer and the three operator cards.
2. `/phone` accepts `05xxxxxxxx` / `06xxxxxxxx` / `07xxxxxxxx` and moves to `/processing`.
3. `/share?id=...` shows the progress card, WhatsApp and Messenger buttons.
4. At 10/10: the congratulations card, the QR section, then the green «احصل على 60GB مجانا»
   button. Clicking it navigates straight to the sponsor offer; there is no loading step or
   second button.
5. Share the URL once on WhatsApp and check the Arabic preview with the campaign image.
   If an older preview is cached, refresh it in the Facebook Sharing Debugger.

## Backup

`backups/algerie-telecom-24-pre-change.zip` in the original project is the untouched
copy taken before these changes.
