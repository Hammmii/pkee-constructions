import type { PayloadRequest } from "payload";
import type { ReactNode } from "react";
import { isSalesStaff } from "@/collections/access";
import { AutoSubmitForm } from "@/components/admin/activity-filters";
import { StaffHeader } from "@/components/admin/staff-header";
import {
  activityStatusFilters,
  buildActivityQuery,
  humanizeStatus,
  isManagerRole,
  LEAD_COLLECTIONS,
  type LeadCollectionSlug,
  leadSubtitle,
  leadTitle,
  relativeTime,
} from "@/lib/admin";

type ViewProps = {
  initPageResult: { req: PayloadRequest };
  searchParams?: Record<string, string | string[] | undefined>;
};

type ActivityRow = {
  createdAt: string;
  href: string;
  id: string | number;
  status: string;
  subtitle: string | null;
  title: string;
  type: LeadCollectionSlug;
};

/** Full, readable type label per lead collection (shown as a text chip). */
const TYPE_LABEL: Record<LeadCollectionSlug, string> = {
  quotes: "Quote",
  "dealer-applications": "Trade application",
  "contact-messages": "Contact message",
  consultations: "Consultation",
  "sample-requests": "Sample request",
};

async function ActivityView({ initPageResult, searchParams = {} }: ViewProps) {
  const { req } = initPageResult;
  const { payload, user } = req;
  if (!user || !isSalesStaff({ req })) {
    return (
      <div className="pk-wrap">
        <StaffHeader
          title="Recent requests"
          description="This workspace is available to sales staff."
          current="activity"
          sales={false}
        />
      </div>
    );
  }
  const roles = (user as { roles?: string[] } | null)?.roles ?? [];
  const typeFilter = LEAD_COLLECTIONS.find(({ slug }) => slug === searchParams.type)?.slug;
  const selected = LEAD_COLLECTIONS.filter(({ slug }) => !typeFilter || slug === typeFilter);
  const queues = selected.map((collection) => {
    const status = payload.collections[collection.slug].config.fields.find(
      (field) => "name" in field && field.name === "status",
    );
    const statuses =
      status?.type === "select"
        ? status.options.map((option) => (typeof option === "string" ? option : option.value))
        : [];
    return { ...collection, statuses };
  });
  const { collections, statusOptions, statusFilter } = activityStatusFilters(
    queues,
    searchParams.status,
  );
  const where = buildActivityQuery({ status: statusFilter });

  const results = await Promise.all(
    collections.map(({ slug }) =>
      payload.find({
        collection: slug,
        where,
        sort: "-createdAt",
        limit: 200,
        depth: 1,
        req,
        overrideAccess: false,
      }),
    ),
  );

  const rows: ActivityRow[] = [];
  results.forEach((result, index) => {
    const slug = collections[index]?.slug;
    if (!slug) return;
    for (const doc of result.docs) {
      const record = doc as unknown as Record<string, unknown>;
      rows.push({
        createdAt: String(record.createdAt ?? ""),
        href: `/admin/collections/${slug}/${String(record.id)}`,
        id: doc.id,
        status: typeof record.status === "string" ? record.status : "unknown",
        subtitle: leadSubtitle(slug, record),
        title: leadTitle(slug, record),
        type: slug,
      });
    }
  });
  rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const visible = rows.slice(0, 200);

  return (
    <div className="pk-wrap" style={{ maxWidth: "none" }}>
      <StaffHeader
        title="Recent requests"
        description={`Showing the ${visible.length} most recent requests across every inbox. Open one to reply or change its status.`}
        current="activity"
      />

      <AutoSubmitForm>
        <label>
          <span className="pk-muted">Type</span>
          <select name="type" defaultValue={typeFilter ?? ""}>
            <option value="">All request types</option>
            {LEAD_COLLECTIONS.map(({ slug, title }) => (
              <option key={slug} value={slug}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="pk-muted">Status</span>
          <select name="status" defaultValue={statusFilter ?? ""}>
            <option value="">Any status</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {humanizeStatus(status)}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">Apply filters</button>
        {(typeFilter || statusFilter) && <a href="/admin/activity">Clear filters</a>}
      </AutoSubmitForm>

      {visible.length === 0 ? (
        <p className="pk-empty">
          No requests match these filters.{" "}
          {(typeFilter || statusFilter) && <a href="/admin/activity">Clear filters</a>}
        </p>
      ) : (
        <ul className="pk-activity">
          {visible.map((row) => (
            <li key={`${row.type}-${String(row.id)}`}>
              <span className="pk-type" data-type={row.type}>
                {TYPE_LABEL[row.type]}
              </span>
              <span className="pk-activity-main">
                <a href={row.href}>{row.title}</a>
                {row.subtitle ? <span className="pk-muted">{row.subtitle}</span> : null}
              </span>
              <span className="pk-chip">{humanizeStatus(row.status)}</span>
              <time className="pk-muted" dateTime={row.createdAt} title={row.createdAt}>
                {relativeTime(row.createdAt)}
              </time>
            </li>
          ))}
        </ul>
      )}

      {isManagerRole(roles) ? (
        <p className="pk-muted">
          Export:{" "}
          {LEAD_COLLECTIONS.map(
            ({ slug, title }, index): ReactNode => (
              <span key={slug}>
                {index > 0 ? " · " : ""}
                <a href={`/custom/api/export/${slug}`}>{title} CSV</a>
              </span>
            ),
          )}
        </p>
      ) : null}
    </div>
  );
}

export { ActivityView };
