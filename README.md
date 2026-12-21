# Dastak Dai

Dastak Dai (دستک دے) — *Create • Invite • Celebrate*.

Digital invitation website built with Next.js 15, MySQL, Tailwind CSS 4 and Framer Motion.

## Features

**Customers**
- Homepage hero video of the site's own cards floating, with falling olive leaves (drawn in code — see "Hero video")
- 14 event categories (Wedding, Nikah, Mehndi, Barat, Walima, Engagement, Birthday, Baby Shower, Aqiqah, Anniversary, Eid & Iftar, Corporate, Graduation, Housewarming)
- 40 ready-made templates in 8 layout styles (royal, floral, Mughal arch, minimal, celestial, playful, modern, botanical), all with 3D tilt
- Flow: pick event → pick card → fill details with live preview → get link → **Send on WhatsApp**
- Private edit link: change anything later and the **same link updates for every guest** (guest pages also refresh themselves every 30 s)
- Guest page: 3D envelope opening, countdown, Google Maps directions, add to calendar, call host, WhatsApp share, RSVP form
- Rich WhatsApp link preview image (Open Graph)
- “My Invitations” page (saved on the device)

**Super admin** (`/admin`)
- Dashboard: invitations, revenue, pending payments, views, RSVPs, 14-day chart, sales by event, top templates
- Invitations: search/filter, mark paid (removes watermark), disable/enable, delete, view RSVPs, WhatsApp the customer
- Templates: create/edit with live preview (style, fonts, colour palette, price, featured, live/hidden)
- Categories: create/edit/hide, including form labels and default text per event
- Settings: business name, WhatsApp payment number, currency

**Selling model:** free templates are fully usable. Premium templates show a light “PREVIEW” watermark until the customer pays (via the WhatsApp payment button) and the admin marks the invitation as paid.

## Run locally

1. Start MySQL (or MariaDB) — e.g. XAMPP → MySQL **Start** — and create an empty database:

   ```sql
   CREATE DATABASE best_invitation CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. Copy `.env.example` to `.env.local` and set at least `DATABASE_URL`
   (`mysql://USER:PASSWORD@HOST:3306/best_invitation`; XAMPP's default is `mysql://root:@localhost:3306/best_invitation`).

3. Run:

   ```bash
   npm install
   npm run dev        # http://localhost:3100 — while changing code (Turbopack, pages compile on first visit)
   npm run preview    # http://localhost:3100 — fast production build, to use / check the site
   ```

   `npm run preview` builds first (about a minute); stop `npm run dev` before running it.

Without `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env.local`, `npm run dev` accepts the demo login
`admin@bestinvitation.com` / `admin123`. **In production (including `npm run preview`)
`ADMIN_EMAIL`, a strong `ADMIN_PASSWORD` and `ADMIN_SECRET` (16+ random characters) are required** — without them admin
and customer logins are refused. Set `NEXT_PUBLIC_SITE_URL` to your real domain (it is used in share links).

## Database (MySQL / MariaDB)

All data lives in MySQL 5.7+ / 8.x or MariaDB 10.3+. On first start the app creates its tables by itself
(`src/lib/schema.js`) and fills them:

- if an old `data/db.json` (and `data/analytics.json`) exists, everything in it is **imported** — invitations, guests,
  RSVPs, wishes, customers, requests, reviews, messages, FAQs, settings and visitor analytics;
- otherwise the built-in catalogue (categories + templates) is added.

The JSON files are left untouched and are not used afterwards. New catalogue versions (`SEED_VERSION` in
`src/lib/seed.js`) add their templates on the next start.

| Table | Holds |
| --- | --- |
| `invitations` | one row per invitation (card details in the `data` JSON column) |
| `invitation_guests`, `invitation_rsvps`, `invitation_wishes` | guest list, replies and duas of each invitation |
| `customers`, `requests` | accounts and their change / custom-design requests |
| `templates`, `template_categories`, `categories` | the catalogue |
| `reviews`, `messages`, `faqs`, `settings` | website content and the contact inbox |
| `visitors`, `page_views` | visitor analytics (page views older than 120 days are removed) |

Code: `src/lib/sql.js` (connection pool), `src/lib/schema.js` (tables), `src/lib/dbSetup.js` (first-run setup / import),
`src/lib/db.js` (every query the app makes). Card artwork is stored in the database, so set
`max_allowed_packet=64M` in the MySQL config (XAMPP: `mysql/bin/my.ini`, under `[mysqld]`); the server log warns when
it is lower.

Back up with `mysqldump best_invitation > backup.sql` (or phpMyAdmin → Export).

## Project structure

```
src/app/(site)/        public website (home, categories, templates, create, edit, my-invitations)
src/app/i/[slug]/      guest invitation page + WhatsApp preview image
src/app/admin/         super admin login + panel
src/app/api/           API routes (invitations, RSVP, admin CRUD)
src/components/card/   invitation card renderer + decorative SVG styles
scripts/hero-video/     the home page hero video (scene + renderer)
src/lib/db.js          all database queries (MySQL, see "Database")
src/lib/seed.js        default categories, palettes and templates
src/lib/legal.js       Terms & Conditions and Privacy Policy text (/terms, /privacy)
public/logo/           Dastak logo (dastak-logo.png original; nav/full versions; icons in src/app/icon.png, apple-icon.png)
```

## Customer accounts

Customers can register with email + password or **Continue with Google**, then see all their booked designs at
`/account`, edit them, see payment status and RSVPs, and send change requests. Invitations made on a device before
logging in can be added to the account with one click. Admin sees everyone under **Customers** and answers
**Requests** (the reply appears in the customer's account).

### Google login setup (one time)

1. Open <https://console.cloud.google.com/> and create (or pick) a project.
2. **APIs & Services → OAuth consent screen**: choose *External*, fill the app name (Dastak Dai), support email,
   and add your domain. Publish the app when you go live.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID** → *Web application*.
4. Under **Authorized redirect URIs** add (one per environment):
   - `http://localhost:3100/api/auth/google/callback`
   - `https://YOUR-DOMAIN/api/auth/google/callback`
5. Copy the Client ID and Client secret into `.env.local`:

   ```
   GOOGLE_CLIENT_ID=xxxxxxxx.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=xxxxxxxx
   NEXT_PUBLIC_SITE_URL=https://YOUR-DOMAIN
   ```
6. Restart the server. Until these are set, the Google button shows “not set up yet”.

## SEO

- Set `NEXT_PUBLIC_SITE_URL` in `.env.local` to the live domain (e.g. `https://dastak.pk`). Canonical URLs, the sitemap, `robots.txt` and share images all use it.
- Optional Search Console / Bing ownership codes: `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`.
- Generated automatically: `/sitemap.xml` (public pages + every event with templates, refreshed hourly), `/robots.txt`, `/manifest.webmanifest` and `/opengraph-image` (default WhatsApp/Facebook preview). The favicon and home-screen icon are `src/app/icon.png` and `src/app/apple-icon.png`, cut from the logo.
- Structured data (`src/lib/seo.js`): Organization + WebSite on the home page, FAQPage on home and Contact (from Admin → FAQs), ContactPage, and breadcrumbs on event pages.
- Never indexed: admin, account, login/register, the card editor, edit links, My Invitations and personal invitation pages (`/i/…`).
- After going live, submit `https://<your-domain>/sitemap.xml` in Google Search Console.

## Hero video

The home page background video (`public/hero/hero.mp4` / `.webm`, plus `hero-rtl.*` with the cards on the left for
Urdu) is made entirely in code — no AI tools. `scripts/hero-video/scene.html` draws the scene with HTML/CSS/SVG: the
site's own card designs (`scripts/hero-video/cards/*.jpg`), falling olive leaves, rising light and sparkles, all moving
in a seamless 10-second loop. To change it, edit the scene, check stills, then render (needs Chrome and ffmpeg):

```bash
node scripts/hero-video/render.mjs --preview   # 4 still frames in scripts/hero-video/preview/
node scripts/hero-video/render.mjs             # public/hero/hero.mp4, hero.webm, hero-poster.jpg
node scripts/hero-video/render.mjs --rtl       # Urdu version: public/hero/hero-rtl.*
```
