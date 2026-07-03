# Vouch

Collect testimonials with a shareable link and embed a clean **Wall of Love** on your site.

Core loop: **create a space → share the collection link → customer submits a testimonial → you approve it → it appears in your embeddable widget.**

## Stack

- **Next.js 16** (App Router, server components + server actions), TypeScript
- **Tailwind CSS v4**
- **Prisma 6** — SQLite in dev, Postgres in production
- **Auth.js (NextAuth)** — email magic link + optional Google OAuth
- **Stripe** — Pro subscription ($19/mo) via Checkout + Customer Portal

## Plans

| | Free | Pro ($19/mo) |
|---|---|---|
| Spaces | 1 | 3 |
| Testimonials per space | 10 | Unlimited |
| "Powered by Vouch" on embeds | Yes | Removed |

Limits are enforced server-side (`lib/plan.ts`); the Stripe webhook is the single source of truth for plan changes.

## Local development

```bash
npm install
cp .env.example .env        # then set AUTH_SECRET (npx auth secret)
npm run db:migrate          # creates SQLite dev.db and applies migrations
npm run db:seed             # optional: demo user + space + testimonials
npm run dev
```

- Magic-link emails are **printed to the server console** in dev (no SMTP needed). Sign in with any email and click the logged link.
- Billing is disabled unless `STRIPE_*` vars are set; the app runs free-plan-only without them.

### Smoke tests

With a server running on port 3100 (`npm run build && npm run start -- -p 3100`):

```bash
npm run test:smoke    # public routes, widget API, auth gating
npm run test:gating   # plan limits and branding flips
node scripts/auth-e2e.mjs <server-log-file>   # full magic-link auth flow
```

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | SQLite file in dev; Postgres URL in prod |
| `NEXT_PUBLIC_APP_URL` | yes | Public base URL (share links, embeds, Stripe redirects) |
| `AUTH_SECRET` | yes | Auth.js session encryption — `npx auth secret` |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | no | Enables Google sign-in when both set |
| `EMAIL_SERVER_HOST/PORT/USER/PASSWORD`, `EMAIL_FROM` | prod | SMTP for magic links (dev prints to console) |
| `STRIPE_SECRET_KEY` | for billing | Stripe API key |
| `STRIPE_WEBHOOK_SECRET` | for billing | Webhook signature verification |
| `STRIPE_PRICE_ID_PRO` | for billing | `price_…` id of the $19/mo Pro price |

## Deploying to production (Vercel + Postgres)

1. **Database**: create a Postgres DB (Neon / Supabase / Vercel Postgres). In `prisma/schema.prisma` change the datasource provider to `postgresql`, delete the SQLite `prisma/migrations` folder (dev history doesn't transfer across providers), then run `npx prisma migrate dev --name init-postgres` once against the new DB to generate Postgres migrations.
2. **Vercel**: import the repo, set every env var above (`NEXT_PUBLIC_APP_URL` = your production domain). Run `npx prisma migrate deploy` in CI or as a pre-build step.
3. **Email**: point `EMAIL_SERVER_*` at a transactional provider (Resend SMTP, Postmark, SES).
4. **Stripe**: create a Product with a $19/mo recurring Price → set `STRIPE_PRICE_ID_PRO`. Add a webhook endpoint for `https://yourdomain.com/api/webhooks/stripe` subscribed to `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted` → set `STRIPE_WEBHOOK_SECRET`. Test the full upgrade in test mode before switching to live keys.
5. **Google OAuth** (optional): create OAuth credentials with redirect URI `https://yourdomain.com/api/auth/callback/google`.

## Project structure

```
app/
  page.tsx                  # marketing landing page
  s/[slug]/                 # public testimonial collection form
  embed/[slug]/             # embeddable Wall of Love (iframe target)
  api/v1/walls/[slug]/      # public JSON feed of approved testimonials
  api/webhooks/stripe/      # subscription lifecycle -> plan changes
  api/auth/[...nextauth]/   # Auth.js handlers
  signin/                   # magic link + Google sign-in
  (dashboard)/              # authenticated app
    dashboard/              # spaces overview
    spaces/new              # create space
    spaces/[id]             # moderation queue (approve/reject/delete)
    spaces/[id]/embed       # widget snippet + live preview
    spaces/[id]/settings    # edit/delete space
    settings/billing        # plan, upgrade, Stripe portal
auth.ts                     # Auth.js configuration
lib/                        # prisma client, plan limits, validation, rate limit
components/                 # ui primitives + feature components
prisma/schema.prisma        # data model (SQLite dev / Postgres prod)
scripts/                    # seed + smoke/E2E test scripts
```

## Known limitations (v1)

- Text testimonials only — no video, no image avatars.
- In-memory rate limiting on the public form (per instance; fine for one region/instance, swap for Upstash/Redis if you scale out).
- Widget embeds via `<iframe>`; a script-tag embed with auto-height is a fast-follow.
- No self-serve account deletion (handle manually in the DB; ship before GDPR traffic).
- Downgrade behavior: extra spaces/testimonials are kept but new collection is blocked past free limits.
