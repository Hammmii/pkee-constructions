/**
 * Pure helpers for the admin quote pipeline kanban. Kept free of Payload /
 * React imports so they stay trivially unit-testable.
 */

export type PipelineNote = {
  note: string;
  author?: string | null;
  date: string;
};

export type PipelineQuote = {
  id: string;
  reference: string;
  customerName: string;
  customerEmail?: string | null;
  status: string;
  assignedToId?: string | number | null;
  assignedToName?: string | null;
  leadScore?: number | null;
  source?: string | null;
  /** "Product · source" context line, pre-computed server-side. */
  contextLine?: string | null;
  createdAt: string;
  updatedAt: string;
  notes: PipelineNote[];
};

export type StatusOption = { label: string; value: string };

export type ColumnMap = Record<string, PipelineQuote[]>;

/** Group quotes into status columns, preserving the incoming order per column. */
export function groupQuotesByStatus(quotes: PipelineQuote[], statuses: StatusOption[]): ColumnMap {
  const columns: ColumnMap = {};
  for (const status of statuses) columns[status.value] = [];
  for (const quote of quotes) {
    if (!columns[quote.status]) columns[quote.status] = [];
    columns[quote.status]?.push(quote);
  }
  return columns;
}

/**
 * Return a new column map with the quote moved to `newStatus`. The quote
 * keeps its relative position if it was already in the target column,
 * otherwise it is appended at the end. Unknown ids return the input unchanged.
 */
export function moveQuoteInColumns(
  columns: ColumnMap,
  quoteId: string,
  newStatus: string,
): ColumnMap {
  const target = columns[newStatus];
  if (!target) return columns;
  if (target.some((quote) => quote.id === quoteId)) return columns;

  const next: ColumnMap = {};
  let moved: PipelineQuote | undefined;
  for (const [status, quotes] of Object.entries(columns)) {
    next[status] = quotes.filter((quote) => {
      if (quote.id !== quoteId) return true;
      moved = quote;
      return false;
    });
  }
  if (!moved) return columns;
  next[newStatus] = [...target, { ...moved, status: newStatus }];
  return next;
}

/**
 * Build the notes payload for a quote whose status changed: the existing
 * notes plus an audit entry recording the transition.
 */
export function appendStatusChangeNote(
  existing: PipelineNote[],
  newStatus: string,
  statusLabel: string,
  authorId: string | number,
  date: string,
): PipelineNote[] {
  const entry: PipelineNote = {
    note: `Status changed to ${statusLabel} (${newStatus})`,
    author: String(authorId),
    date,
  };
  return [...existing, entry];
}

/** Plain-language guidance shown under each stage so reps know what it means. */
export const STAGE_HELP: Record<string, string> = {
  new: "Just submitted. Make first contact.",
  contacted: "Customer has been reached and the request is confirmed.",
  qualified: "Project scope, budget and timing are understood.",
  "site-visit": "Measuring or visiting the site is booked or done.",
  design: "Layout, material or colour choices are being prepared.",
  "quote-preparing": "Pricing and the written quote are being drafted.",
  "quote-sent": "Quote has gone to the customer. Follow up on it.",
  negotiation: "Customer is comparing options or asking for changes.",
  won: "Customer accepted. Project moves to delivery.",
  lost: "Customer went elsewhere or the project was cancelled.",
  archived: "Closed and kept for records only.",
};

/** Stages that close the lead. They are hidden from the "active only" view. */
export const CLOSED_STAGES = new Set(["won", "lost", "archived"]);

/** Recommended next stage in the normal sales flow. Null when the lead is closed. */
export const NEXT_STAGE: Record<string, string> = {
  new: "contacted",
  contacted: "qualified",
  qualified: "site-visit",
  "site-visit": "design",
  design: "quote-preparing",
  "quote-preparing": "quote-sent",
  "quote-sent": "negotiation",
  negotiation: "won",
};

/** Next recommended stage for a quote, or null when there is no sensible next step. */
export function nextStageFor(status: string): string | null {
  return NEXT_STAGE[status] ?? null;
}

/** Customer-facing label for a stage value, falling back to the raw value. */
export function stageLabel(value: string, statuses: StatusOption[]): string {
  return statuses.find((status) => status.value === value)?.label ?? value;
}
