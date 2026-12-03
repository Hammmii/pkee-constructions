"use client";

import { type DragEvent, useRef, useState } from "react";
import { updatePipelineQuote } from "@/actions/admin-quote";
import {
  groupQuotesByStatus,
  type PipelineQuote,
  type StatusOption,
} from "@/components/admin/pipeline-helpers";
import { relativeTime } from "@/lib/admin";

type Assignee = { id: string; name: string };

type Props = {
  assignees: Assignee[];
  canAssign: boolean;
  initialQuotes: PipelineQuote[];
  statuses: StatusOption[];
};

type PatchBody = {
  assignedTo?: string | null;
  status?: string;
};

type SaveState =
  | { phase: "saving" | "saved" }
  | { phase: "failed"; error: string; retry?: PatchBody };

type View = "list" | "board";

const CLOSED_STATUSES = new Set(["won", "lost", "archived"]);
const DRAG_TYPE = "application/x-pkee-quote-id";

function QuoteCard({
  quote,
  saveState,
  assignees,
  canAssign,
  statuses,
  onSave,
  onDragStart,
  onDragEnd,
}: {
  quote: PipelineQuote;
  saveState?: SaveState;
  assignees: Assignee[];
  canAssign: boolean;
  statuses: StatusOption[];
  onSave: (body: PatchBody) => void;
  onDragStart?: (event: DragEvent<HTMLElement>) => void;
  onDragEnd?: () => void;
}) {
  const saving = saveState?.phase === "saving";
  const assignedTo = String(quote.assignedToId ?? "");
  const retry = saveState?.phase === "failed" ? saveState.retry : undefined;

  return (
    <article
      className="pk-quote"
      draggable={Boolean(onDragStart) && !saving}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <div className="pk-quote-summary">
        <div className="pk-quote-ref">
          <a href={`/admin/collections/quotes/${quote.id}`}>{quote.reference}</a>
          {typeof quote.leadScore === "number" ? (
            <span className="pk-chip">Lead score {quote.leadScore}</span>
          ) : null}
        </div>
        <div className="pk-quote-meta">
          <strong>{quote.customerName}</strong>
          {quote.contextLine ? <span className="pk-subline">{quote.contextLine}</span> : null}
          {quote.createdAt ? (
            <time className="pk-muted" dateTime={quote.createdAt} title={quote.createdAt}>
              {relativeTime(quote.createdAt)}
            </time>
          ) : null}
        </div>
      </div>
      <div className="pk-quote-controls">
        <label>
          <span className="pk-muted">Status</span>
          <select
            aria-label={`Status for ${quote.reference}`}
            disabled={saving}
            onChange={(event) => onSave({ status: event.target.value })}
            value={quote.status}
          >
            {statuses.map(({ label, value }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {canAssign ? (
          <label>
            <span className="pk-muted">Assignee</span>
            <select
              aria-label={`Assignee for ${quote.reference}`}
              disabled={saving}
              onChange={(event) => onSave({ assignedTo: event.target.value || null })}
              value={assignedTo}
            >
              <option value="">Unassigned</option>
              {assignedTo && !assignees.some(({ id }) => id === assignedTo) ? (
                <option value={assignedTo}>{quote.assignedToName ?? "Assigned staff"}</option>
              ) : null}
              {assignees.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {saveState ? (
          <div className="pk-quote-save" data-phase={saveState.phase}>
            {saveState.phase === "failed" ? (
              <>
                <span className="pk-error">{saveState.error}</span>
                {retry ? (
                  <button type="button" onClick={() => onSave(retry)}>
                    Retry
                  </button>
                ) : null}
              </>
            ) : (
              <span>{saving ? "Saving…" : "Saved"}</span>
            )}
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function PipelineBoard({ assignees, canAssign, initialQuotes, statuses }: Props) {
  const [quotes, setQuotes] = useState(initialQuotes);
  const [view, setView] = useState<View>("list");
  const [search, setSearch] = useState("");
  const [activeOnly, setActiveOnly] = useState(false);
  const [overColumn, setOverColumn] = useState<string | null>(null);
  const [saves, setSaves] = useState<Record<string, SaveState>>({});
  const [announcement, setAnnouncement] = useState("");
  const inFlight = useRef(new Set<string>());
  const searchTerm = search.trim().toLowerCase();
  const visibleQuotes = quotes.filter((quote) => {
    if (activeOnly && CLOSED_STATUSES.has(quote.status)) return false;
    if (!searchTerm) return true;
    return [
      quote.reference,
      quote.customerName,
      quote.customerEmail,
      quote.contextLine,
      quote.source,
      quote.assignedToName,
    ]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm);
  });
  const columns = groupQuotesByStatus(visibleQuotes, statuses);

  const save = async (quote: PipelineQuote, body: PatchBody) => {
    if (inFlight.current.has(quote.id)) return;
    if (body.status === quote.status) return;
    if (
      body.assignedTo !== undefined &&
      (body.assignedTo ?? "") === String(quote.assignedToId ?? "")
    ) {
      return;
    }
    inFlight.current.add(quote.id);

    const setSaveState = (state: SaveState) =>
      setSaves((previous) => ({ ...previous, [quote.id]: state }));

    setSaveState({ phase: "saving" });
    setAnnouncement(`Saving quote ${quote.reference}`);
    try {
      const result = await updatePipelineQuote(quote.id, body);
      if (!result.ok) {
        setSaveState({
          phase: "failed",
          error: result.error,
          retry: result.retryable ? body : undefined,
        });
        setAnnouncement(`Quote ${quote.reference} could not be saved. ${result.error}`);
        return;
      }
      setQuotes((previous) =>
        previous.map((record) => {
          if (record.id !== quote.id) return record;
          const assignedToName =
            (result.assignedTo ?? "") === String(record.assignedToId ?? "")
              ? record.assignedToName
              : assignees.find(({ id }) => id === result.assignedTo)?.name;
          return {
            ...record,
            status: result.status,
            assignedToId: result.assignedTo,
            assignedToName,
          };
        }),
      );
      setSaveState({ phase: "saved" });
      setAnnouncement(`Quote ${quote.reference} saved`);
    } catch {
      setSaveState({
        phase: "failed",
        error: "The save could not be confirmed. Try again.",
        retry: body,
      });
      setAnnouncement(`The save for quote ${quote.reference} could not be confirmed. Try again.`);
    } finally {
      inFlight.current.delete(quote.id);
    }
  };

  const handleDrop = (status: string) => (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setOverColumn(null);
    const id = event.dataTransfer.getData(DRAG_TYPE);
    const quote = visibleQuotes.find((record) => record.id === id);
    if (quote) void save(quote, { status });
  };

  const renderCard = (quote: PipelineQuote) => (
    <QuoteCard
      key={quote.id}
      quote={quote}
      saveState={saves[quote.id]}
      assignees={assignees}
      canAssign={canAssign}
      statuses={statuses}
      onSave={(body) => void save(quote, body)}
      onDragStart={
        view === "board"
          ? (event) => {
              if (inFlight.current.has(quote.id)) {
                event.preventDefault();
                return;
              }
              event.dataTransfer.setData(DRAG_TYPE, quote.id);
              event.dataTransfer.effectAllowed = "move";
            }
          : undefined
      }
      onDragEnd={() => setOverColumn(null)}
    />
  );

  return (
    <div className="pk-pipeline">
      <div className="pk-pipeline-toolbar">
        <label className="pk-pipeline-search">
          Search quotes
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, reference, or material"
          />
        </label>
        <label className="pk-pipeline-scope">
          <input
            type="checkbox"
            checked={activeOnly}
            onChange={(event) => setActiveOnly(event.target.checked)}
          />
          Active quotes only
        </label>
        <fieldset className="pk-pipeline-views" aria-label="Quote view">
          <button
            type="button"
            aria-label="List view"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
          >
            List
          </button>
          <button
            type="button"
            aria-label="Board view"
            aria-pressed={view === "board"}
            onClick={() => setView("board")}
          >
            Board
          </button>
        </fieldset>
      </div>
      <p className="pk-pipeline-count">
        {visibleQuotes.length} {visibleQuotes.length === 1 ? "quote" : "quotes"}
      </p>
      <span className="pk-pipeline-announcement" role="status">
        {announcement}
      </span>
      {visibleQuotes.length === 0 ? (
        <p className="pk-pipeline-empty">
          {quotes.length ? "No quotes match these filters." : "There are no quotes in this queue."}
        </p>
      ) : view === "list" ? (
        <ul className="pk-pipeline-list" aria-label="Quotes">
          {visibleQuotes.map((quote) => (
            <li className="pk-pipeline-row" key={quote.id}>
              {renderCard(quote)}
            </li>
          ))}
        </ul>
      ) : (
        <div className="pk-board">
          {statuses.map(({ label, value }) => (
            <section
              aria-label={`${label} column`}
              className={`pk-col${overColumn === value ? " pk-col-over" : ""}`}
              key={value}
              onDragOver={(event) => {
                if (!event.dataTransfer.types.includes(DRAG_TYPE)) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                setOverColumn(value);
              }}
              onDragLeave={(event) => {
                if (
                  event.relatedTarget instanceof Node &&
                  event.currentTarget.contains(event.relatedTarget)
                ) {
                  return;
                }
                setOverColumn((current) => (current === value ? null : current));
              }}
              onDrop={handleDrop(value)}
            >
              <header className="pk-col-head">
                <span>{label}</span>
                <span className="pk-chip">{columns[value]?.length ?? 0}</span>
              </header>
              <div className="pk-col-body">{columns[value]?.map(renderCard)}</div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
