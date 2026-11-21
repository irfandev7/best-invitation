# Best Invitation

3D digital invitation website built with Next.js 15, React Three Fiber, Tailwind CSS 4 and Framer Motion.

## Features

**Customers**
- 3D animated homepage (floating invitation cards, gold rings, sparkles, mouse parallax)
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

```bash
npm install
npm run dev        # http://localhost:3100
```

Admin login is configured in `.env.local`:

```
ADMIN_EMAIL=admin@bestinvitation.com
ADMIN_PASSWORD=admin123
ADMIN_SECRET=change-this-to-a-long-random-string
NEXT_PUBLIC_SITE_URL=http://localhost:3100
```

**Change these before going live**, and set `NEXT_PUBLIC_SITE_URL` to your real domain (it is used in share links).

## Data storage

Data is stored in `data/db.json` (created and seeded automatically on first run). This works on any VPS / Node host
(`npm run build && npm start`). For serverless hosting such as Vercel, replace the functions in `src/lib/db.ts` with a
real database (MongoDB, Postgres, etc.) — the rest of the app only talks to that file.

## Project structure

```
src/app/(site)/        public website (home, categories, templates, create, edit, my-invitations)
src/app/i/[slug]/      guest invitation page + WhatsApp preview image
src/app/admin/         super admin login + panel
src/app/api/           API routes (invitations, RSVP, admin CRUD)
src/components/card/   invitation card renderer + decorative SVG styles
src/components/three/  3D hero scene
src/lib/seed.ts        default categories, palettes and the 40 templates
```
