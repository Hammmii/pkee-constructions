import type { PayloadRequest, Where } from "payload";
import { isSalesStaff } from "@/collections/access";
import { QUOTE_STATUSES } from "@/collections/Quotes";
import { StaffHeader } from "@/components/admin/staff-header";
import {
  isManagerRole,
  LEAD_COLLECTIONS,
  leadSubtitle,
  leadTitle,
  relativeTime,
} from "@/lib/admin";

type ViewProps = { initPageResult: { req: PayloadRequest } };

const NEW_REQUESTS: Where = { status: { equals: "new" } };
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
  const dayAgo = new Date(Date.now() - 86_400_000).toISOString();
  const waiting: Where = { and: [NEW_REQUESTS, { createdAt: { less_than_equal: dayAgo } }] };
  const scoped = { req, overrideAccess: false } as const;
  const queues = await Promise.all(
    LEAD_COLLECTIONS.map(async ({ slug, title }) => {
      const [newRequests, older] = await Promise.all([
        payload.find({
          ...scoped,
          collection: slug,
          where: NEW_REQUESTS,
          sort: "createdAt",
          limit: 8,
          depth: 1,
        }),
        payload.count({ ...scoped, collection: slug, where: waiting }),
      ]);
      return {
        slug,
        title,
        count: newRequests.totalDocs,
        older: Math.min(older.totalDocs, newRequests.totalDocs),
        items: newRequests.docs.map((doc) => {
          const record = doc as unknown as Record<string, unknown>;
          const customer =
            slug === "quotes" ? (record.customer as { name?: string } | null)?.name : null;
          return {
            href: `/admin/collections/${slug}/${doc.id}`,
            createdAt: doc.createdAt,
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
      <dl className="pk-totals">
        <div>
          <dt>New requests</dt>
          <dd>{total}</dd>
        </div>
        <div>
          <dt>New for 24 hours or more</dt>
          <dd>{older}</dd>
        </div>
      </dl>
      <section className="pk-section" aria-labelledby="pk-follow-up">
        <div className="pk-section-head">
          <div>
            <h2 id="pk-follow-up">Needs follow-up</h2>
            <p className="pk-muted">Up to eight new requests, oldest first.</p>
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
                <time className="pk-muted" dateTime={item.createdAt} title={item.createdAt}>
                  {relativeTime(item.createdAt)}
                </time>
              </li>
            ))}
          </ul>
        ) : (
          <p className="pk-empty">No new requests waiting for follow-up.</p>
        )}
      </section>
      <section className="pk-section" aria-labelledby="pk-intake-queues">
        <div className="pk-section-head">
          <div>
            <h2 id="pk-intake-queues">Intake queues</h2>
            <p className="pk-muted">New requests by waiting time.</p>
          </div>
        </div>
        <ul className="pk-queue-list">
          {queues.map(({ slug, title, count, older }) => (
            <li key={slug}>
              <a className="pk-record" href={`/admin/collections/${slug}`}>
                {title}
              </a>
              <div className="pk-queue-age">
                <p className="pk-muted">
                  <span>{count - older} under 24 hours</span>
                  <span className="pk-age-older">{older} waiting 24 hours or more</span>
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
            <h2 id="pk-quote-stages">Quotes by stage</h2>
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
          <p className="pk-empty">No quotes to show yet.</p>
        )}
      </section>
    </div>
  );
}

export { Dashboard };
