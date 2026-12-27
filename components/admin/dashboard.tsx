import type { PayloadRequest, Where } from "payload";
import { isSalesStaff } from "@/collections/access";
import { QUOTE_STATUSES } from "@/collections/Quotes";
import { StaffHeader } from "@/components/admin/staff-header";
import {
  ageInHours,
  isManagerRole,
  LEAD_COLLECTIONS,
  leadSubtitle,
  leadTitle,
  relativeTime,
  SLA_AMBER_HOURS,
  SLA_RED_HOURS,
  slaBucket,
} from "@/lib/admin";

type ViewProps = { initPageResult: { req: PayloadRequest } };

const NEW_REQUESTS: Where = { status: { equals: "new" } };
const SLA_LABEL = {
  ok: "Under 24 hours",
  amber: "Waiting 24 hours or more",
  red: "Overdue, 72 hours or more",
} as const;
const CONTENT_TOOLS = [
  { title: "Products", collection: "products" },
  { title: "Projects", collection: "projects" },
  { title: "Pages", collection: "pages" },
  { title: "Media", collection: "media" },
] as const;

async function Dashboard({ initPageResult }: ViewProps) {
  const { req } = initPageResult;
  const { payload, user } = req;
  if (!user) return null;

  if (!isSalesStaff({ req })) {
    return (
      <div className="pk-wrap">
        <StaffHeader
          title="Content workspace"
          description="Manage the PKEE website."
          current="overview"
          sales={false}
        />
        <section className="pk-section" aria-labelledby="pk-content-tools">
          <h2 id="pk-content-tools">Content tools</h2>
          <ul className="pk-shortcuts">
            {CONTENT_TOOLS.map(({ title, collection }) => (
              <li key={collection}>
                <a href={`/admin/collections/${collection}`}>{title}</a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  const canExport = isManagerRole(user.roles ?? []);
  const now = Date.now();
  const amberCutoff = new Date(now - SLA_AMBER_HOURS * 3_600_000).toISOString();
  const redCutoff = new Date(now - SLA_RED_HOURS * 3_600_000).toISOString();
  const waiting: Where = { and: [NEW_REQUESTS, { createdAt: { less_than_equal: amberCutoff } }] };
  const overdue: Where = { and: [NEW_REQUESTS, { createdAt: { less_than_equal: redCutoff } }] };
  const scoped = { req, overrideAccess: false } as const;
  const queues = await Promise.all(
    LEAD_COLLECTIONS.map(async ({ slug, title }) => {
      const [newRequests, older, late] = await Promise.all([
        payload.find({
          ...scoped,
          collection: slug,
          where: NEW_REQUESTS,
          sort: "createdAt",
          limit: 8,
          depth: 1,
        }),
        payload.count({ ...scoped, collection: slug, where: waiting }),
        payload.count({ ...scoped, collection: slug, where: overdue }),
      ]);
      return {
        slug,
        title,
        count: newRequests.totalDocs,
        older: Math.min(older.totalDocs, newRequests.totalDocs),
        overdue: Math.min(late.totalDocs, newRequests.totalDocs),
        items: newRequests.docs.map((doc) => {
          const record = doc as unknown as Record<string, unknown>;
          const customer =
            slug === "quotes" ? (record.customer as { name?: string } | null)?.name : null;
          return {
            href: `/admin/collections/${slug}/${doc.id}`,
            createdAt: doc.createdAt,
            bucket: slaBucket(ageInHours(doc.createdAt) ?? 0),
            title: leadTitle(slug, record),
            detail: [customer, leadSubtitle(slug, record)].filter(Boolean).join(", "),
            queue: title,
          };
        }),
      };
    }),
  );

  const total = queues.reduce((sum, queue) => sum + queue.count, 0);
  const older = queues.reduce((sum, queue) => sum + queue.older, 0);
  const overdueTotal = queues.reduce((sum, queue) => sum + queue.overdue, 0);
  const largestQueue = Math.max(1, ...queues.map(({ count }) => count));
  const newQuoteCount = queues.find(({ slug }) => slug === "quotes")?.count ?? 0;
  const quoteStages = await Promise.all(
    QUOTE_STATUSES.map(async ({ label, value }) => ({
      label,
      value,
      count:
        value === "new"
          ? newQuoteCount
          : (
              await payload.count({
                ...scoped,
                collection: "quotes",
                where: { status: { equals: value } },
              })
            ).totalDocs,
    })),
  );
  const largestStage = Math.max(1, ...quoteStages.map(({ count }) => count));
  const items = queues
    .flatMap((queue) => queue.items)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .slice(0, 8);

  return (
    <div className="pk-wrap">
      <StaffHeader
        title="Staff dashboard"
        description="Review requests and keep quotes moving."
        current="overview"
      />
      <section className="pk-attention" aria-labelledby="pk-attention-title">
        <h2 id="pk-attention-title" className="pk-attention-title">
          Needs you now
        </h2>
        <ul className="pk-attention-list">
          <li>
            <a href="/admin/activity?status=new">
              <strong>{total}</strong>
              <span>New, not yet contacted</span>
            </a>
          </li>
          <li className={older ? "pk-attention-amber" : undefined}>
            <a href="/admin/activity?status=new">
              <strong>{older}</strong>
              <span>Waiting 24 hours or more</span>
            </a>
          </li>
          <li className={overdueTotal ? "pk-attention-red" : undefined}>
            <a href="/admin/activity?status=new">
              <strong>{overdueTotal}</strong>
              <span>Overdue, 72 hours or more</span>
            </a>
          </li>
        </ul>
      </section>
      <section className="pk-section" aria-labelledby="pk-follow-up">
        <div className="pk-section-head">
          <div>
            <h2 id="pk-follow-up">Needs follow-up</h2>
            <p className="pk-muted">
              The eight oldest new requests. Open one to reply and change its stage.
            </p>
          </div>
          <a className="pk-button" href="/admin/pipeline">
            Open quote pipeline
          </a>
        </div>
        {items.length ? (
          <ul className="pk-follow-list">
            {items.map((item) => (
              <li className="pk-follow-row" key={item.href}>
                <div>
                  <a className="pk-record" href={item.href}>
                    {item.title}
                  </a>
                  {item.detail && <p className="pk-subline">{item.detail}</p>}
                </div>
                <span className="pk-muted">{item.queue}</span>
                <span className={`pk-sla pk-sla-${item.bucket}`}>{SLA_LABEL[item.bucket]}</span>
                <time className="pk-muted" dateTime={item.createdAt} title={item.createdAt}>
                  {relativeTime(item.createdAt)}
                </time>
              </li>
            ))}
          </ul>
        ) : (
          <p className="pk-empty">
            All caught up. No new requests are waiting. New website requests appear here first.
          </p>
        )}
      </section>
      <section className="pk-section" aria-labelledby="pk-intake-queues">
        <div className="pk-section-head">
          <div>
            <h2 id="pk-intake-queues">Intake queues</h2>
            <p className="pk-muted">
              New requests in each inbox, split by how long they have waited.
            </p>
          </div>
        </div>
        <ul className="pk-queue-list">
          {queues.map(({ slug, title, count, older, overdue: late }) => (
            <li key={slug}>
              <a className="pk-record" href={`/admin/collections/${slug}`}>
                {title}
              </a>
              <div className="pk-queue-age">
                <p className="pk-muted">
                  <span>{count - older} under 24 hours</span>
                  <span className="pk-age-older">{older} waiting 24 hours or more</span>
                  {late > 0 ? <span className="pk-age-late">{late} overdue</span> : null}
                </p>
                <div className="pk-count-bar" aria-hidden="true">
                  <span style={{ width: `${((count - older) / largestQueue) * 100}%` }} />
                  <span
                    className="pk-count-bar-older"
                    style={{ width: `${(older / largestQueue) * 100}%` }}
                  />
                </div>
              </div>
              {canExport && (
                <a
                  className="pk-export"
                  href={`/custom/api/export/${slug}`}
                  aria-label={`Export ${title} CSV`}
                >
                  Export CSV
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className="pk-section" aria-labelledby="pk-quote-stages">
        <div className="pk-section-head">
          <div>
            <h2 id="pk-quote-stages">Quote stages</h2>
            <p className="pk-muted">
              {canExport ? "All quotes you can access." : "Quotes assigned to you."}
            </p>
          </div>
          <a className="pk-button" href="/admin/pipeline">
            View all stages
          </a>
        </div>
        {quoteStages.some(({ count }) => count > 0) ? (
          <ul className="pk-stage-list">
            {quoteStages.map(({ label, value, count }) => (
              <li key={value}>
                <span>{label}</span>
                <div className="pk-count-bar" aria-hidden="true">
                  <span style={{ width: `${(count / largestStage) * 100}%` }} />
                </div>
                <strong>{count}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <p className="pk-empty">
            No quotes yet. They will appear here once customers request one.
          </p>
        )}
      </section>
    </div>
  );
}

export { Dashboard };
