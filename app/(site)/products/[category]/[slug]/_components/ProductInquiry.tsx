import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { FinishSwatches, type Swatch } from "./FinishSwatches";

export function ProductInquiry({
  children,
  productSlug,
  finishes,
  colors,
}: {
  children?: ReactNode;
  productSlug: string;
  finishes: Swatch[];
  colors: Swatch[];
}) {
  return (
    <form action="/quote" method="get" className="mt-8 space-y-5" aria-label="Material inquiry">
      <input type="hidden" name="product" value={productSlug} />
      <FinishSwatches title="Finishes" name="finish" swatches={finishes} />
      <FinishSwatches title="Colours" name="color" swatches={colors} />
      <div className="border-t rule pt-6">
        <p className="text-label text-ink/70">Quoted per project</p>
        <div className="mt-4 hidden flex-wrap gap-3 md:flex">
          <Button type="submit">Request a quote</Button>
          <Button type="submit" formAction="/samples" variant="ghost">
            Request a sample
          </Button>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-ink/70">
          Share your dimensions, preferred finish and installation needs for a project quote.
        </p>
        {children}
      </div>
      <fieldset
        aria-label="Product actions"
        className="fixed inset-x-0 bottom-0 z-40 border-t rule bg-bone px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] md:hidden"
      >
        <div className="flex gap-3">
          <Button type="submit" className="flex-1">
            Request a quote
          </Button>
          <Button type="submit" formAction="/samples" variant="ghost" className="flex-1">
            Request a sample
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
