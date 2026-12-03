import Link from "next/link";
import { cn } from "@/lib/utils";

type PaginationProps = {
  page: number;
  totalPages: number;
  query: string;
  className?: string;
};

function href(query: string, page: number): string {
  const params = new URLSearchParams(query);
  if (page > 1) params.set("page", String(page));
  else params.delete("page");
  const qs = params.toString();
  return qs ? `/products?${qs}` : "/products";
}

const edgeLink =
  "inline-flex min-h-11 items-center rounded-action border border-ink/35 px-3 text-sm text-ink hover:bg-stone/40 sm:px-4";

export function Pagination({ page, totalPages, query, className }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const windowed =
    totalPages <= 7
      ? pages
      : pages.filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1);

  return (
    <nav
      aria-label="Pagination"
      className={cn("grid grid-cols-[1fr_auto_1fr] items-center gap-2", className)}
    >
      {page > 1 && (
        <Link href={href(query, page - 1)} className={cn(edgeLink, "col-start-1 justify-self-end")}>
          Previous
        </Link>
      )}
      <p className="col-start-2 row-start-1 whitespace-nowrap px-1 text-center text-sm text-ink/75 sm:hidden">
        Page {page} of {totalPages}
      </p>
      <div className="col-start-2 row-start-1 hidden items-center gap-2 sm:flex">
        {windowed.map((p, i) => {
          const gap = i > 0 && p - (windowed[i - 1] ?? 0) > 1;
          return (
            <span key={p} className="flex items-center gap-2">
              {gap && (
                <span aria-hidden className="text-ink/65">
                  …
                </span>
              )}
              <Link
                href={href(query, p)}
                aria-label={`Page ${p}`}
                aria-current={p === page ? "page" : undefined}
                className={cn(
                  "flex size-11 items-center justify-center rounded-action text-sm",
                  p === page ? "bg-ink text-bone" : "text-ink hover:bg-stone/40",
                )}
              >
                {p}
              </Link>
            </span>
          );
        })}
      </div>
      {page < totalPages && (
        <Link
          href={href(query, page + 1)}
          className={cn(edgeLink, "col-start-3 row-start-1 justify-self-start")}
        >
          Next
        </Link>
      )}
    </nav>
  );
}
