# PKEE Constructions — Website

Marketing + catalog site for PKEE Constructions (360 Keewatin St, Winnipeg, MB) —
premium decorative building materials. Built with **Next.js 16 (App Router) ·
TypeScript strict · Tailwind v4 · Payload CMS 3 · Postgres**. Leads are
delivered to the client via direct WhatsApp chat (the business number in
`lib/site.ts`). Not
ecommerce: every conversion flows into quote / consultation / trade application.

## Redesign

The [implementation plan](docs/redesign-plan.md) covers the public showroom,
staff workspace, order workflow, and milestone gates.

## Setup

```bash
npm install
cp .env.example .env        # fill in values (never commit .env)
npm run db:start            # embedded project-local Postgres (scripts/db.mjs)
npm run payload migrate     # create schema
npm run dev                 # starts embedded DB (if not running) + Next dev on :3000
```

Seeding (dev/staging only, refuses to run with NODE_ENV=production and
refuses a non-local DATABASE_URL unless ALLOW_PROD_SEED=1):

```bash
node scripts/seed.mjs   # idempotent; generates its own placeholder media
```

Then open `http://localhost:3000/admin` and log in. (If seeded media
binaries are missing in a fresh checkout, re-run the seed.)

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Embedded DB + Next dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run db:start` / `db:stop` / `db:status` | Embedded Postgres control |
| `npm run payload migrate` | Apply Payload/Postgres migrations |
| `npm run generate:types` | Regenerate `payload-types.ts` |
| `npm run check` | Biome + `tsc --noEmit` (quality gate) |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright money-path tests |
| `node qa/check-links.mts` | Full-site link/route audit (dev server on :3000) |

## Going to production (Vercel)

Vercel deploys `main` on every push. Before pointing the real domain at it:

- [ ] Set env vars in the Vercel project: `DATABASE_URL` (hosted Postgres,
      e.g. Neon/Supabase), `PAYLOAD_SECRET`, `PAYLOAD_PUBLIC_SERVER_URL`
      (the production URL), `NEXT_PUBLIC_SITE_URL`, `PUBLIC_CONTACT_EMAIL`,
      `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`,
      and `NEXT_PUBLIC_ANALYTICS_ID` (optional — no-op when unset).
      Never commit `.env`.
- [ ] Check the migration status against the intended database. Review and
      apply pending migrations before building code that needs the new schema.
- [ ] Verify a Vercel Preview against its hosted database. Check the home page,
      catalog, a product detail, media, sitemap and admin sign-in. Stage a
      production build with `vercel deploy --prod --skip-domain` and exercise
      the same paths with production settings before promotion.
- [ ] Media storage: media is served from **Supabase Storage** via
      `@payloadcms/storage-s3` (wired in `payload.config.ts` for the `media`
      collection only). Set the `S3_*` env vars from `.env.example`
      (`S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`,
      `S3_ENDPOINT` = `https://<project-ref>.supabase.co/storage/v1/s3`,
      `S3_REGION`). When `S3_BUCKET` is unset, Payload logs a boot warning
      and media falls back to the local disk (local dev/CI only).
      Re-upload or migrate approved media to the intended storage bucket.
      Keep the development seed on disposable databases. The `media` bucket
      should be private. Payload serves public catalog images through its file
      route and checks staff access for intake files. Verify that catalog images
      load through `/api/media/file/...` and `/_next/image`, and that unsigned
      Storage URLs deny access even after the CDN cache has been checked.
- [ ] Confirm the Supabase Data API roles cannot read or write Payload tables.
      Verify that the server's database role can still load published content
      and process authenticated staff requests.
- [ ] Add the approved production hostnames to a Cloudflare Turnstile widget.
      Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` together
      in Vercel Production. The production forms reject submissions until
      both keys are configured. Verify a real submission, a rejected
      missing or invalid token, and a successful retry before promoting.
      With Turnstile enabled, an online submission requires JavaScript.
      The form provides the showroom phone link as an alternative.
- [ ] Move quote, trade and Studio attachments to presigned private uploads
      before launch. Verify the advertised file sizes on Vercel, check that
      authorized staff can open files, and confirm that unsigned storage URLs
      deny access.
- [ ] Confirm the site owner's domain. Attach the apex and `www` in Vercel,
      add the DNS records Vercel provides, then verify HTTPS and the
      canonical host in `NEXT_PUBLIC_SITE_URL` before promoting.
- [ ] Replace draft assets and factual claims with approved content. Use
      [the content checklist](CONTENT-GAPS.md) to track the handoff.
