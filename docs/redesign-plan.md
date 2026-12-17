# PKEE website and admin redesign implementation plan

Rebuild the public interface as a material showroom and the Payload admin as a staff workspace. The first complete journey runs from a PVC wall panel in a room through product selection, quote submission, and staff follow-up. PKEE supplies, fabricates, and installs decorative materials. Customers request a quote, sample, consultation, or trade application. Public pricing, cart, and checkout are outside PKEE’s business model.

This plan extends the workspace execution plan and its M0–M11 gates. Use the brand overview, technical architecture, UI design system, motion spec, and admin plan for governing details. Record approved changes to those documents in the same implementation checkpoint.

## Experience and visual system

- **Showroom:** Open on a real PVC wall panel in an installed room with direct access to the category and quote. Use a consistent Room / Surface / Edge sequence to show the same finish at three scales. Follow with material families, rooms, completed projects, a short fabrication story, and the Winnipeg showroom at 360 Keewatin St.
- **Visual system:** Bone for reading, catalog, and forms. Ink for process and project chapters. Stone for quiet boundaries. Brass for fine rules and contrast-tested accents. Ink focus indicators on light backgrounds. Use Neue Montreal and Editorial New once licensed, with Inter and Fraunces as the existing fallbacks. Keep colour grading and grain off product images and finish swatches.
- **Cards and controls:** use an open layout with gently rounded photo corners and captions on the page surface. Use real links, visible labels and a single destination per card. Show product image, name and one verified differentiator. Category cards show material family and use case. Project cards link installed materials with verified relationships. Use one pill profile for action buttons, text links for navigation and paired image/label swatches for finishes. Focus, selected, pending, success, error, disabled and empty states are part of each component.
- **Motion:** Show the hero immediately and retire the preloader with a motion-spec update. Use CSS for simple states, Motion for local transitions, and GSAP ScrollTrigger for one scoped desktop fabrication sequence. Integrate Lenis once, keep touch scrolling native, and give reduced-motion users an immediate linear layout. Use the existing transform, opacity, filter and clip-path limits. Pause offscreen motion and keep catalog, forms and admin clear of marketing scroll choreography.
- **Modals and drawers:** Use an accessible gallery dialog and mobile filter drawer. Keep finish selection inline and use full pages for intake. Escape, focus containment and restoration, visible close, scroll restoration, touch controls and image position are acceptance criteria. Start with native dialog plus shared focus and scroll handling. Evaluate Radix Dialog only if the prototype exposes a gap the existing primitives cannot cover.
- **Photography:** Brief the client for an installed wide shot, same-finish macro and seam/edge photo, fabrication/installation details, and showroom material displays. Label concept imagery in previews. Approved photos, specs and usage rights feed the production CMS.
- **Copy:** Use plain punctuation and short, specific labels. Keep official material names intact and use hyphens where the word needs one.

### Component specifications

| Component | Shape and hierarchy | Interaction |
|---|---|---|
| Navigation | Wordmark, plain text links, a fine active underline and one pill CTA. Mega menu uses grouped links and a few material images. | Enter/Space opens menu buttons, Escape closes them, and focus returns to the trigger. Mobile uses a full-height menu with space for showroom information. |
| Product and category cards | Rounded image crop, caption outside the photo, generous gaps and a visible name. Category and project sizes can vary with layout. | Image zooms gently under its mask and the title gets a fine underline. Cards stay in place on hover. Keyboard focus outlines the entire link. |
| Buttons and links | Solid ink or outlined pills for actions. Inline links use type and an underline. One primary action per decision. | Brief press feedback. Pending actions show text and prevent a second submission. Loading, success and retry are announced. |
| Gallery and swatches | Large curved photo edge, smaller named finish samples, and a visibly selected finish. | Room/Surface/Edge updates the caption. Lightbox opens on demand and restores the opener. Finishes carry into both intake routes. |
| Filters and pagination | Text links and understated controls on the page surface. Current page is visually and semantically distinct. | Drawer applies filters to the URL, lists retain position on Back, and result count announces updates. |
| Forms and dialogs | Open field groups with persistent labels. Dialogs use a rounded edge and restrained scrim. Staff views use rows and dividers. | Focus errors on submit, retain entered values, restore focus after closing, and show exact save or retry states. |

[GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) · [Motion accessibility](https://motion.dev/docs/react-accessibility) · [Lenis](https://github.com/darkroomengineering/lenis) · [Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog)

## Architecture

Keep Next.js 16, strict TypeScript, Tailwind v4, Payload 3, Postgres, Vercel and existing route groups. Read the installed Next.js docs before changing routing, caching or Server Actions. Keep public reads in Server Components with published-only CMS queries, URL-based filters and existing route URLs. Centralize cache tags and revalidation around catalog, media and project changes. Use small client islands where the visitor interacts, with deferred animation and responsive AVIF/WebP through next/image. Keep private admin reads and confirmable actions outside public caching.

Use React Hook Form with shared Zod schemas and revalidate on the server with safeParse. Preserve the native form action for progressive enhancement. Test Turnstile and honeypot under the production configuration. Since the Turnstile widget needs JavaScript, provide an approved accessible alternate intake path with equivalent abuse controls and a clear way to reach staff. Export PII only through role-scoped, audited staff operations.

### Data and staff workflow

1. **Role policy.** Align Payload login, collection access, dashboard counts, activity, CSV, per-record reads and mutations. Enforce assigned-record scope for sales reps and content-only scope for editors. Pass the authenticated request and use overrideAccess false for staff reads. Check manager-only assignment and export permissions server-side.
2. **Private attachments.** Authorize direct presigned uploads to private staged storage. Verify object ownership, intent, MIME and size server-side before attaching it. Serve staff files only after record-level authorization with a short-lived signed URL. Inventory and migrate legacy lead files out of public Media, verify access, then retire old public access through an approved cutover. Include expiry and orphan handling.
3. **Intake and references.** Persist a unique reference for each quote, sample, consultation and trade application. Use database-backed allocation and idempotency for new submissions. Backfill legacy records without reusing identifiers. Preserve product, finish, service intent and source across the request. Separate Custom Studio from normal consultations in staff triage while retaining historical records. Distinguish a requested time from a confirmed appointment.
4. **Staff workspace.** Use Payload root and custom views for login branding, Needs Follow-up, quotes, other intake queues, catalog, projects, media and settings. Give sales staff search, filters, a list and a keyboard-operable board alternative. Detail shows customer brief, private attachments, owner, due date, next action and an event history. Status and assignment actions return per-record save or retry feedback. Use server-side versions or conditional writes for concurrent edits.
5. **Quote to order.** Preserve current quote stages and require an explicit, authorized order action on an accepted quote revision. Store the accepted scope, finish, quantities, dimensions, service type and source revision as a snapshot. Define who can approve, fulfill, reschedule and cancel, plus whether a quote can split into multiple jobs. Design supply, fabrication and installation as applicable milestones. Keep the order record, history event and notification intent in one transaction. Add a database uniqueness constraint matching confirmed split-order rules to make retries safe. Invoicing, payments and customer tracking require a separate business decision.
6. **Notifications.** Current intake saves to Payload and offers a customer-initiated WhatsApp link. Confirm whether to restore Resend for customer acknowledgments and staff alerts. After the transaction commits, deliver from a durable outbox via a Payload job runner with an explicit Vercel trigger. Use stable event identities, retry/backoff, delivery history and staff visibility into failures. A failed notification should leave the submitted record and reference usable. Schedule staff reminders from the next-action due date. Send customer messages only for agreed milestones.

[Payload Local API](https://payloadcms.com/docs/local-api/overview) · [Payload transactions](https://payloadcms.com/docs/database/transactions) · [Payload Jobs Queue](https://payloadcms.com/docs/jobs-queue/overview) · [Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys)

## Milestones and acceptance

| Gate | Build | Verify before advancing |
|---|---|---|
| **M0 · Baseline** | Record checked-in QA failures, dependency inventory, preview environment, migrations and asset hosting. | Staging builds, production-sized media renders, known test failures are reproduced and assigned. |
| **M1 · UI foundations** | Tokens, typography, type scale, spacing, links, buttons, cards, fields, swatches, dialog, progress and status. Keep the internal design-system route. | All states at mobile/desktop width, keyboard and reduced motion. |
| **M2 · CMS foundations** | Additive media roles and types, private storage, finish data, access policy, compatible schema migrations and seeds. | Role matrix and private object access pass, legacy data still reads, editor previews and published queries work. |
| **M3 · Site shell** | Site header, PVC-led Materials menu, mobile navigation and contextual actions, footer, route transitions, 404/error/loading. | Focus order, Escape and focus restore, native navigation/back and direct links, one mobile CTA area. |
| **M4 · Home** | PVC-first hero, Room/Surface/Edge treatment, spaces, real work, fabrication, showroom. | Static content visible on first render, direct action in first view, no content hidden in reduced motion. |
| **M5 · Materials** | /products, category, detail, cards, filtering, search, sort, pagination, gallery and specs. | Shareable URLs, stable back navigation, empty states, invalid URLs, published-only content, context passed into sample and quote. |
| **M6 · Quote** | Choose supply/fabrication/installation/unsure, progressively disclose project questions, private attachments, review and confirmation. | Full material-to-quote Playwright flow, validation and retry, one persisted request under repeat submission, production bot protection. |
| **M7 · Spaces and projects** | Solutions index/details and projects index/case studies, before/after and material links. | Project-to-product and Get This Look link to correct published material and context. |
| **M8 · Secondary intake** | Trade, Samples and Consultation plus confirmations. | Roles, safe reference-only confirmations, routing, pending versus confirmed appointments, and pickup or delivery rules approved. |
| **M9 · Business pages** | Custom Studio and confirmation, About, Contact, FAQ, privacy, terms and warranty. | Studio briefs route correctly, confirmed showroom/contact data, approved policy copy, working map and accessible contact flow. |
| **M10 · Staff tools** | Needs Follow-up, quote list/board, record edit, exports, activity, approved order flow and notification delivery. | Authenticated lead assignment and stage changes survive reload, scoped roles, notification retry and concurrent order conversion pass. |
| **M11 · Launch** | Production-like staging, real content, redirects/canonicals, structured data, analytics, operational handover and release. | tsc and Biome clean, money paths green, mobile Lighthouse ≥90, LCP <2.5s, INP <200ms and CLS <0.1. |

Test touch, keyboard, 200% zoom, reduced motion, slow networks, missing media, denied access, invalid input, and failure recovery. Review Product, LocalBusiness and BreadcrumbList where applicable, server-generated metadata, canonical URLs, sitemaps and robots. Keep admin, internal previews and personal confirmations out of indexing. Use production-sized imagery for mobile Lighthouse and real-interaction instrumentation for INP. Review analytics along the conversion funnel without sending personal data.

## Delivery and handoff

The first implementation increment covers the rounded action and media
tokens, keyboard focus, masthead, PVC-first showroom, catalog cards, and
product links that preserve the selected product in quote and sample
intake. The showroom reads its photograph from the published Home record.
Development seeding supplies a labeled concept image until PKEE approves
real installation photography. The Room, Surface, and Edge interaction
requires matching photography. The staff workspace includes the daily
follow-up queue, searchable quote list and board, and recent requests. Sales reps see assigned records. Managers
can assign quotes and export requests. Exports follow Payload collection
access rules and carry a private, no-store response header. Editors go
straight to content. Quote
status and assignment changes are validated on the server. The dashboard charts
show new requests by waiting time and quotes by stage. Each chart uses
the same data access rules as its staff queue. Order conversion
and notification delivery still require an approved workflow.

The material handoff now carries explicitly selected, named finishes and
colours into quote and sample requests from both desktop and mobile through
a native GET form. The server resolves request defaults against the published product, and the
receiving forms render the validated values in their native HTML. Changing a
product clears stale preferences. The catalog schema and intake records
keep their existing field structure.

The material library now opens directly on results at mobile widths. Its
filter drawer stages choices until Show results and restores focus on close.
Applied filters and pagination use the same URL state. Changing a filter
returns to page one and Back restores the earlier result set.

Homepage and intake copy now uses shorter labels and plain punctuation.
The homepage recognizes the original seed sentence while keeping CMS edits.
About shows the showroom and published company content without placeholder
bios or milestones. Confirmation pages describe the next action without
an unverified response time. Public quote, trade, sample and consultation
receipts show only the request reference. Contact and Studio show a
generic receipt. WhatsApp drafts use the request type and any reference.

Conversion forms and confirmation actions now share the pill button and
its focus and press states. The homepage preloads the hero at high
priority with image sizes that match the rendered layout. Catalog
navigation preserves the previous scroll position when visitors go back.
Homepage material images use the CMS descriptions. The warranty route
directs visitors to the showroom for support. Draft policies
stay out of the sitemap and declare noindex until approved.

The existing Media routes now check staff access before serving intake
attachments or generated image sizes. Sales reps can read quote files
while assigned to the quote. Dealer and Studio uploads follow their
existing sales queue permissions. Public assets remain accessible. This
interim update recognizes the upload labels used by the original intake
actions and stops putting customer and company names in new Media
labels. Before launch, audit existing remote objects and caches, migrate
verified intake files to private storage, and replace action multipart
uploads with presigned uploads.

Quote, trade and Studio submissions now verify the actual bytes before
creating any Media records for a group of attachments. Files must match
the supported PDF and image formats. A mismatched or unsupported file
returns a correction message before the request is saved.

- **Latest catalog comparison:** The catalog fetches only filter fields
  for its options and prioritizes decoding its first image. One back-to-back
  simulated mobile run improved the catalog score from 89 to 92 and LCP
  from 3.58s to 3.29s. Product metadata and content now share a CMS lookup.
  The 2.5s LCP target and field INP remain open.
- **Previous mobile verification:** The homepage shares its Home CMS query
  between metadata and page rendering and fetches it alongside the catalog
  data. Three simulated mobile Lighthouse runs scored 91, with a median
  3.45s LCP. A single catalog run scored 89 at 3.73s LCP and a product
  detail run scored 90 at 3.52s LCP. CLS stayed below 0.001 on all three
  pages. The catalog score, 2.5s LCP target and field INP remain open.
- **Previous intake and mobile verification:** 156 unit tests and 31 browser
  checks passed against the integrated local build. Mobile Lighthouse
  measured home, catalog, and product LCP at 3.57s, 3.53s, and 3.39s.
  Scores were 86, 90, and 90. The LCP target and home score remain open.
  The homepage loads the fabrication animation only on qualifying
  desktop devices.
- **Current local verification:** 149 unit tests and 48 browser checks
  passed, including scroll restoration, keyboard lightbox operation,
  attachment access, and quote and contact submissions without JavaScript.
  Final mobile Lighthouse scores were 89 for home, 91 for catalog, and
  92 for product detail. LCP was 3.84s, 3.55s, and 3.30s respectively.
  CLS was 0 on all three pages. The 2.5s LCP gate and field INP remain open.
- **First increment verification:** local production build, all 145 unit tests,
  the quote and trade submissions, and an authenticated manager stage change
  persisted after reload. Mobile Lighthouse recorded 87 for home, 92 for
  catalog, and 87 for product detail. LCP was 4.09s, 3.43s, and 4.12s
  respectively, and CLS was 0 on all three. Payload theme hints now apply
  only to admin routes, eliminating the observed storefront reload.
  Performance and field INP remain release gates.
- **Starting point:** The local production build audit passed 145 unit tests and 15/18 targeted Playwright checks. Recheck two streamed not-found assertions and the duplicate product-spec locator on a fresh build. Two Biome warnings were reported. Confirm current production reachability, storage and authenticated staff behaviour in staging before signing off on the baseline.
- **Ownership:** Main agent maintains the decisions and milestone gates, assigns bounded work, integrates every branch and verifies the user journey. Use Astra for visual critique, migration/access review and critical decisions. Use smaller workers for route batches, component implementation, QA and content inventories. Give each worker a bounded file set and acceptance criteria, then review the diff before integration.
- **Workspace:** Keep the app and implementation docs in the existing pkee repository. Keep root governing documents, tracked QA evidence, migrations, local database, media, secrets and deployment metadata. Reclaim generated caches or test artifacts only after checking that they are ignored, idle and reproducible. Commit and push verified checkpoints.
- **Decisions by milestone:** Approve examples and visual tone at M1. Supply verified photography, specs and font licenses for public launch. Confirm notification channels and operator ownership for M10. Validate what PKEE staff do after acceptance, including invoicing boundaries, split orders and installation scheduling, before committing the order schema. Defer comparison tools, calculators and visualizer until the Phase 1 gates are green.
