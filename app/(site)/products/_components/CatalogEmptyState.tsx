import { Button } from "@/components/ui/Button";

/** Catalog empty state: reset filters, or fall through to the quote flow. */
export function CatalogEmptyState({ resetHref }: { resetHref?: string }) {
  return (
    <div className="rule flex flex-col items-start gap-6 border-t py-12">
      <h2 className="m-0 text-3xl font-medium tracking-tight text-ink">
        {resetHref ? "No materials match those filters." : "No materials are listed yet."}
      </h2>
      <p className="max-w-md text-ink/70">
        {resetHref
          ? "Try removing a filter or tell us what material you need."
          : "Tell us what material you need."}
      </p>
      <div className="flex flex-wrap gap-4">
        {resetHref && (
          <Button href={resetHref} variant="ghost">
            Clear all filters
          </Button>
        )}
        <Button href="/quote">Can&apos;t find it? Request it</Button>
      </div>
    </div>
  );
}
