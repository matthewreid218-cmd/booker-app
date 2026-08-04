# Booker — We Get The Job Done

Jamaica's marketplace for getting things done. Launching in May Pen (Clarendon) and Mandeville
(Manchester), with St. Catherine next.

This is a real, working Next.js application — not a mockup. It runs today with zero external
credentials in **demo mode** (bookings, quotes, accounts and dashboards all work using data stored
in your browser), and is built so adding real credentials switches each piece to live behavior
without rewriting any pages.

This README assumes you're on **Windows** and using **PowerShell**.

---

## 1. What to install first

1. **Node.js** — https://nodejs.org, download the "LTS" version, run the installer, click Next
   through everything.
2. **Git** — https://git-scm.com/download/win, download, run the installer, defaults are fine.
3. Restart your computer (or close/reopen any terminal windows) so both are on your PATH.

Check they installed correctly in PowerShell:

```powershell
node -v
npm -v
git -v
```

## 2. Open the project

1. Unzip `booker-app.zip` somewhere easy, like `C:\Users\YourName\booker-app`.
2. Open that folder in File Explorer.
3. Click in the address bar, type `powershell`, press Enter. A terminal opens inside that folder.

## 3. Install and run it locally

```powershell
npm.cmd install
npm.cmd run dev
```

(`npm.cmd` avoids a PowerShell execution-policy prompt some setups show — plain `npm` works too if
`npm.cmd` isn't recognized.)

Once it says `Ready`, open http://localhost:3000. Nothing to configure — demo mode works immediately.

## 4. Try the demo

Go to `/sign-in` and pick a role — no password needed:

| Role | What you'll see |
|---|---|
| Customer | Book laundry, request a quote, track a booking |
| Booker Pro | Accept jobs, advance status, submit competitive quotes, see earnings |
| Admin | All bookings, transparent matching scores, Booker Pro verification queue |

Try the full loop: sign in as **customer**, book a Two Load Bundle with Baby & Sensitive Care from
`/book`, confirm it — then as **admin** see it matched, then as **Booker Pro** advance it through
wash/dry/fold/delivery, then back to **customer** to track it. Also try `/quote` — request a quote,
sign in as **Booker Pro**, submit a competitive price from the dashboard's Opportunities section,
then accept it as the customer.

Demo data lives in your browser's `localStorage` under the `booker_demo_v1` prefix — per-device,
not a shared database. Clear your browser storage to reset it.

## 5. Put it on GitHub

1. Create a free account at https://github.com if needed.
2. Click **+** → **New repository**. Name it `booker-app`, leave it empty, click **Create repository**.
3. In PowerShell, inside the `booker-app` folder:

```powershell
git init
git add .
git commit -m "Initial Booker build"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/booker-app.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

## 6. Deploy with Vercel

1. Go to https://vercel.com/new, sign in with "Continue with GitHub".
2. Click **Import** next to `booker-app`.
3. Leave defaults, click **Deploy**. In about a minute you get a live URL.

Open it on your phone and look for **"Install Booker on your phone"** to test the PWA install.

To push an update later:

```powershell
git add .
git commit -m "describe what changed"
git push
```

Vercel redeploys automatically.

## 7. Connect a custom domain

Vercel project → **Settings → Domains** → type your domain → follow the DNS instructions Vercel
shows at your registrar (GoDaddy, Namecheap, etc.). SSL is automatic once DNS points to Vercel.

## 8. Connect real services (one at a time)

In Vercel: **Project Settings → Environment Variables**. Locally: copy `.env.example` to
`.env.local` and fill in the same names.

### Supabase (real accounts + real database)
1. Create a project at https://supabase.com
2. In the SQL editor, run `supabase/migrations/0001_init.sql`, then
   `supabase/migrations/0002_booker_extensions.sql`, then `supabase/seed.sql`, in that order
3. Copy your Project URL and anon key into `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Redeploy — this moves bookings, quotes and accounts from browser demo data to a real Postgres
   database with row-level security

### Stripe (real card payments)
1. Create an account at https://dashboard.stripe.com (test mode keys first)
2. Add `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
3. Build a webhook handler at `src/app/api/payments/webhook/route.ts` verifying
   `STRIPE_WEBHOOK_SECRET` and updating `payments.status` — the table already exists
4. Until done, checkout runs in **Demo payment mode**, clearly labelled — no card numbers are ever
   collected by this codebase in either mode

### Google Maps
1. Enable Places API, Geocoding API and Maps JavaScript API in a Google Cloud project
2. Add `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
3. Until set, the address step and tracking screen show a clearly labelled **Map demonstration mode**

### Google Calendar (the important detail)
The intended calendar belongs to **bookerplatformjamaica@gmail.com**. Google will not connect this
project to that calendar just because the email address is in an environment variable — the Gmail
account owner must authorize access through Google's OAuth consent screen, after the app is
deployed and Google credentials are configured. Never put the Gmail password anywhere in this
project.

1. In Google Cloud Console, create OAuth 2.0 credentials and enable the Calendar API
2. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `GOOGLE_CALENDAR_ID`, and
   confirm `GOOGLE_ADMIN_EMAIL=bookerplatformjamaica@gmail.com`
3. Set `NEXT_PUBLIC_GOOGLE_CALENDAR_ENABLED=true`
4. Build the OAuth exchange route at `src/app/api/integrations/google-calendar/route.ts`
5. After deploying, sign in to bookerplatformjamaica@gmail.com and complete the OAuth consent
   screen from the admin dashboard's calendar connection button
6. **Works today with no setup:** every confirmed booking has a real "Add to calendar" button that
   downloads a genuine `.ics` file, openable by Google Calendar, Apple Calendar or Outlook

### WhatsApp — test this right now
Already live. Click any "Message us on WhatsApp" button, or the floating green button bottom-left.
It should open WhatsApp with a pre-filled message to **(876) 339-6481**. If not, check
`NEXT_PUBLIC_BOOKER_WHATSAPP_NUMBER=18763396481` (digits only, country code first).

### Email
Already live as `mailto:` links to bookerplatformjamaica@gmail.com across the site. Real
*automatic* transactional email needs `EMAIL_API_KEY` from a provider like Resend or Postmark.

### Social media
Add `NEXT_PUBLIC_INSTAGRAM_URL` / `NEXT_PUBLIC_TIKTOK_URL` / etc. and the footer shows real links
automatically. Icons stay hidden until a URL is set.

## 9. Install Booker as an app

- **Android (Chrome):** "Install Booker on your phone" banner, or the install icon in the address bar.
- **iPhone (Safari):** Share icon → "Add to Home Screen".

Booker is a Progressive Web App, not published in the Apple App Store or Google Play Store.

---

## 10. What's real vs. demo right now — full audit

**Fully functional, no credentials needed:**
- Laundry booking flow: Standard, Wash Only, Wash & Dry, Full Care, Two-Load Bundle, Express
  (+30%), Pressing (shirts/pants/uniforms/lab coats), Bulky Items, and itemized Baby & Sensitive
  Care (washing/drying/ironing/handling each separately priced) — with GCT and processing fee math
- Booker Home trades catalogue (electrical, plumbing, AC, handyman) with hourly/quote pricing and
  call-out fees
- Quote request + **competitive bidding**: customers post a job, multiple Booker Pros submit
  independent prices, the customer picks who to accept
- Booking persistence, status timeline ("Booker Track"), and role-protected Customer / Booker Pro /
  Admin dashboards
- Transparent, non-AI provider matching score with a visible factor breakdown ("smart matching,"
  never described as AI)
- Real WhatsApp deep links to (876) 339-6481, real `mailto:` links to bookerplatformjamaica@gmail.com
- Real `.ics` calendar downloads for any confirmed booking (works without Google OAuth)
- Installable PWA: manifest, icons generated from your logo, service worker with offline fallback
  and update notification
- Student Laundry page, Booker Business enquiry page, Booker Pro application form with real
  validation
- Full normalized Postgres schema (two migration files) with row-level security, including the
  student, quote/bidding, and business-team tables

**Works in demo mode, becomes real once you add credentials (all documented above):**
- Card payments (Stripe)
- Real accounts, password recovery, cross-device shared data (Supabase Auth + DB)
- Address autocomplete and live Booker Pro location on a real map (Google Maps)
- Google Calendar sync for Booker Pros and admin — .ics download already works without this
- Automatic transactional email
- Push notifications

**Requires a business or legal decision before going further, not just a credential:**
- Terms of service and privacy policy are placeholder copy — have a Jamaican attorney review before
  accepting real payments or Booker Pro agreements
- GCT rate (currently coded at 15% in `src/lib/pricing/calculate.ts`) — confirm with your accountant
- Commission rate shown in the Booker Pro dashboard (currently 20% in the demo) — set the real number
- Background-check vendor and process for regulated trades (electrical, plumbing, gas) and for
  Booker Care — no instant approval should ever be allowed for either

**Must be completed before onboarding Booker Care providers specifically:**
- A real background-check integration with a recorded pass/fail per provider
- Emergency contact capture, a written safeguarding policy, and an incident-reporting workflow

**Must be tested before public launch:**
- Real payment flow end to end in Stripe test mode, then a small live transaction
- Google's OAuth consent screen approval for Calendar access (Google reviews this — budget a few days)
- Load testing around a real marketing push so slots don't silently overbook — see the scale note below
- Cross-browser install testing on real Android and iPhone devices

### A note on scale
No one can truthfully promise "1 million concurrent users, zero crashing" from application code
alone — that's a hosting and database capacity question, not something this codebase can guarantee
by itself. What this build gives you toward that goal: Next.js on Vercel scales serverless
functions automatically with demand, and Supabase's Postgres can be scaled to larger compute tiers
and read replicas as real traffic grows. Getting to genuinely high concurrency safely requires load
testing (e.g. k6 or Artillery) against a staging environment, connection pooling (Supabase's
built-in pooler or PgBouncer), and a paid Vercel/Supabase tier sized to your real numbers. Treat any
"handles 1M users" claim, including implied ones, as unverified until you've actually load-tested it.

---

## 11. Project structure

```
src/app/                     Pages (App Router) — includes /students, /business, /agents, /quote
src/components/              Shared UI, including booking/ for the laundry wizard
src/lib/data/                Seed data: categories, zones, laundry + trade services, demo agents
src/lib/pricing/             Real price calculator matching the published rate card
src/lib/matching/            Transparent weighted "smart matching" score
src/lib/db/                  Demo (localStorage) data layer — swap for Supabase queries
src/lib/integrations/        Maps, calendar, payments, notifications — each documents its
                              live-credential path and demo fallback
src/types/                   TypeScript types mirroring the Supabase schema
supabase/migrations/         0001_init.sql (core schema) + 0002_booker_extensions.sql (zones,
                              students, quotes/bidding, business teams)
supabase/seed.sql            Seed data matching the live app
public/manifest.json, sw.js  PWA installability
public/brand/                Your original logo files
```

## 12. Known limitations

- Demo mode data is per-browser, not shared across devices — a deliberate limitation of running
  without a database, not a bug
- The demo Booker Pro dashboard signs in as one fixed agent (Shauna F., Mandeville); real
  multi-agent login needs Supabase Auth
- The competitive-quote flow lets any signed-in demo Booker Pro quote any job category for
  demonstration purposes; the real version should restrict quoting to Booker Pros credentialed for
  that specific service
- No automated test suite is included yet (`vitest` is installed and configured)
