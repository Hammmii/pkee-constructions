import { createLocalReq } from "payload";
import { z } from "zod";
import { isSalesManager, isSalesStaff } from "@/collections/access";
import { QUOTE_STATUSES } from "@/collections/Quotes";
import { getPayloadCached } from "@/lib/payload";
import type { Quote } from "@/payload-types";

const relationshipId = z.union([z.number().int().positive(), z.string().regex(/^[1-9]\d*$/)]);
const changeSchema = z.object({
  assignedTo: relationshipId.nullable().optional(),
  status: z
    .custom<Quote["status"]>((value) =>
      QUOTE_STATUSES.some(({ value: status }) => value === status),
    )
    .optional(),
  note: z.string().trim().min(1).max(5000).optional(),
});

function failure(statusCode: number, error: string, retryable = false) {
  return { ok: false, statusCode, error, retryable } as const;
}

function assignmentId(assignment: Quote["assignedTo"]): number | null {
  return typeof assignment === "number" ? assignment : (assignment?.id ?? null);
}

function saved(quote: Quote) {
  const id = assignmentId(quote.assignedTo);
  return {
    ok: true,
    id: quote.id,
    status: quote.status,
    assignedTo: id === null ? null : String(id),
  } as const;
}

export async function saveAdminQuote(id: string, input: unknown, requestHeaders: Headers) {
  const parsedId = relationshipId.safeParse(id);
  const parsed = changeSchema.safeParse(input);
  if (!parsedId.success || !parsed.success) return failure(400, "Invalid quote changes.");

  try {
    const payload = await getPayloadCached();
    const { user } = await payload.auth({ headers: requestHeaders });
    if (!user) return failure(401, "Sign in to update the quote.");
    const req = await createLocalReq({ user }, payload);
    if (!isSalesStaff({ req })) return failure(403, "You do not have access to sales quotes.");
    const { status, assignedTo, note } = parsed.data;
    if (assignedTo !== undefined && !isSalesManager({ req })) {
      return failure(403, "Only sales managers can assign quotes.");
    }

    const quote = await payload.findByID({
      req,
      collection: "quotes",
      id: Number(parsedId.data),
      depth: 0,
      overrideAccess: false,
      disableErrors: true,
    });
    if (!quote) return failure(404, "This quote is unavailable.");

    const data: Partial<Quote> = {};
    if (assignedTo !== undefined) {
      const nextAssignee = assignedTo === null ? null : Number(assignedTo);
      if (nextAssignee !== assignmentId(quote.assignedTo)) {
        if (nextAssignee !== null) {
          const assignee = await payload.findByID({
            collection: "users",
            id: nextAssignee,
            select: { roles: true },
            depth: 0,
            overrideAccess: true,
            disableErrors: true,
          });
          if (!assignee || !isSalesStaff({ req: { user: assignee } })) {
            return failure(400, "Choose a member of the sales team.");
          }
        }
        data.assignedTo = nextAssignee;
      }
    }

    const stage = QUOTE_STATUSES.find(({ value }) => value === status);
    const auditNote =
      stage && quote.status !== stage.value ? `Status changed to ${stage.label}.` : null;
    if (stage && quote.status !== stage.value) data.status = stage.value;

    const noteText = [auditNote, note].filter(Boolean).join(" ");
    if (noteText) {
      data.notes = [
        ...(quote.notes ?? []),
        { note: noteText, author: user.id, date: new Date().toISOString() },
      ];
    }

    if (Object.keys(data).length === 0) return saved(quote);

    const result = await payload.update({
      req,
      collection: "quotes",
      where: { and: [{ id: { equals: quote.id } }, { updatedAt: { equals: quote.updatedAt } }] },
      data,
      depth: 0,
      overrideAccess: false,
    });
    const updated = result.docs[0];
    if (updated) return saved(updated);
    if (result.errors.length > 0) return failure(400, "The quote could not be updated.");
    return failure(409, "This quote changed. Refresh the page to see the latest version.");
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole: unexpected admin saves should be visible in server logs.
    console.error(
      "Could not save an admin quote",
      error instanceof Error ? error.name : "Unknown error",
    );
    return failure(500, "Could not save the quote. Try again.", true);
  }
}
