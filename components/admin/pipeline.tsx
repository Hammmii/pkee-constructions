import type { PayloadRequest } from "payload";
import { isSalesStaff } from "@/collections/access";
import { QUOTE_STATUSES } from "@/collections/Quotes";
import { PipelineBoard } from "@/components/admin/pipeline-board";
import type { PipelineQuote } from "@/components/admin/pipeline-helpers";
import { StaffHeader } from "@/components/admin/staff-header";
import { isManagerRole, leadSubtitle } from "@/lib/admin";
import type { Quote } from "@/payload-types";

type ViewProps = { initPageResult: { req: PayloadRequest } };

function toPipelineQuote(quote: Quote): PipelineQuote {
  const assignee = typeof quote.assignedTo === "object" ? quote.assignedTo : null;
  return {
    id: String(quote.id),
    reference: quote.reference || `Quote ${quote.id}`,
    customerName: quote.customer?.name ?? "Unknown customer",
    customerEmail: quote.customer?.email,
    status: quote.status,
    assignedToId: assignee?.id ?? (typeof quote.assignedTo === "number" ? quote.assignedTo : null),
    assignedToName: assignee?.email ?? null,
    leadScore: quote.leadScore,
    source: quote.source,
    contextLine: leadSubtitle("quotes", quote as unknown as Record<string, unknown>),
    createdAt: quote.createdAt,
    updatedAt: quote.updatedAt,
    notes: [],
  };
}

async function PipelineView({ initPageResult }: ViewProps) {
  const { req } = initPageResult;
  const { payload, user } = req;
  if (!user || !isSalesStaff({ req })) {
    return (
      <div className="pk-wrap">
        <StaffHeader
          title="Quote pipeline"
          description="This workspace is available to sales staff."
          current="pipeline"
          sales={false}
        />
      </div>
    );
  }

  const canAssign = isManagerRole(user.roles ?? []);
  const [quotes, eligible] = await Promise.all([
    payload.find({
      req,
      collection: "quotes",
      sort: "-createdAt",
      limit: 200,
      depth: 1,
      overrideAccess: false,
    }),
    canAssign
      ? payload.find({
          collection: "users",
          overrideAccess: true,
          where: { roles: { in: ["super-admin", "sales-manager", "sales-rep"] } },
          select: { email: true },
          limit: 100,
          sort: "email",
          depth: 0,
        })
      : null,
  ]);

  return (
    <div className="pk-wrap pk-wrap-wide">
      <StaffHeader
        title="Quote pipeline"
        description="Find a quote and update its stage."
        current="pipeline"
      />
      {quotes.totalDocs > quotes.docs.length && (
        <p className="pk-muted">
          Showing the latest {quotes.docs.length} quotes.{" "}
          <a href="/admin/collections/quotes">Browse all quotes</a>
        </p>
      )}
      <PipelineBoard
        assignees={eligible?.docs.map(({ id, email }) => ({ id: String(id), name: email })) ?? []}
        canAssign={canAssign}
        initialQuotes={quotes.docs.map(toPipelineQuote)}
        statuses={[...QUOTE_STATUSES]}
      />
    </div>
  );
}

export { PipelineView };
