import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Track } from "@/components/analytics/Track";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductFilters } from "@/components/catalog/ProductFilters";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { type CatalogFilterState, catalogFilterQuery } from "@/lib/catalog-filters";
import {
  listCategories,
  listFilterOptions,
  listProducts,
  PRODUCT_PAGE_SIZE,
  propertyLabel,
} from "@/lib/queries/products";
import { itemListJsonLd, JsonLd, localBusinessJsonLd } from "@/lib/seo/JsonLd";
import { buildMetadata } from "@/lib/seo/metadata";
import { pvcWallPanels } from "@/lib/site";
import { CatalogEmptyState } from "./_components/CatalogEmptyState";
import { CategoryHub } from "./_components/CategoryHub";
import { Pagination } from "./_components/Pagination";

export const metadata: Metadata = buildMetadata({
  title: "Material Library",
  description:
    "Browse PVC wall panels, decor sheets, faux stone, louvers and more from PKEE Constructions. Visit the showroom at 360 Keewatin St, Winnipeg.",
  path: "/products",
});

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const sp = await searchParams;

  const state: CatalogFilterState = {
    category: single(sp.category),
    material: single(sp.material),
    indoorOutdoor: single(sp.indoorOutdoor),
    backlit: single(sp.backlit) === "1",
    customizable: single(sp.customizable) === "1",
    properties: single(sp.properties)
      ?.split(",")
      .map((p) => p.trim())
      .filter(Boolean),
    q: single(sp.q)?.trim() || undefined,
    sort: single(sp.sort),
  };
  const page = Math.max(1, Number.parseInt(single(sp.page) ?? "1", 10) || 1);

  const [options, result, allCategories] = await Promise.all([
    listFilterOptions(),
    listProducts({
      category: state.category,
      material: state.material,
      indoorOutdoor: state.indoorOutdoor,
      backlit: state.backlit,
      customizable: state.customizable,
      properties: state.properties,
      q: state.q,
      sort: state.sort === "name" ? "name" : "featured",
      page,
    }),
    listCategories(),
  ]);

  // Out-of-range page (e.g. filters shrank the result set): clamp to page 1,
  // preserving the active filters. (Next streams this redirect — the client
  // router / meta refresh performs the navigation.)
  if (result.products.length === 0 && result.total > 0 && page > 1) {
    const qs = catalogFilterQuery(state);
    redirect(qs ? `/products?${qs}` : "/products");
  }

  const hasFilters = Boolean(catalogFilterQuery({ ...state, sort: undefined }));
  const resetHref = state.sort === "name" ? "/products?sort=name" : "/products";
  const categories = [...options.categories].sort(
    (a, b) => Number(b.slug === pvcWallPanels.slug) - Number(a.slug === pvcWallPanels.slug),
  );

  // Filter/search interactions on this listing live in the client filter
  // panel; the active params are reflected here on mount instead.
  const activeFilterProperties = {
    category: state.category ?? null,
    material: state.material ?? null,
    indoorOutdoor: state.indoorOutdoor ?? null,
    backlit: state.backlit,
    customizable: state.customizable,
    properties: state.properties?.length ? state.properties.join(",") : null,
    sort: state.sort ?? null,
  };

  return (
    <div className="flex-1">
      <JsonLd data={[itemListJsonLd(result.products), localBusinessJsonLd()]} />
      {state.q ? <Track event="search" properties={{ q: state.q, results: result.total }} /> : null}
      {hasFilters ? <Track event="filter_use" properties={activeFilterProperties} /> : null}
      <Container className="py-16 md:py-24">
        <div className="rule flex flex-wrap items-end justify-between gap-6 border-b pb-8">
          <div className="max-w-2xl">
            <SectionHeading index="01" label="Products" as="h1">
              Find the right <em className="font-serif italic">material.</em>
            </SectionHeading>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/75">
              Start with a category, or search by look or material. Every material is quoted for
              your project, so there are no public prices to compare.
            </p>
          </div>
          <p className="text-sm text-ink/75" role="status">
            {result.total} {result.total === 1 ? "material" : "materials"}
            {result.total > PRODUCT_PAGE_SIZE && (
              <>
                . Page {result.page} of {result.totalPages}
              </>
            )}
          </p>
        </div>

        {!hasFilters && <CategoryHub categories={allCategories} />}

        <div className="mt-6 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-12 lg:gap-12">
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-24">
              <ProductFilters
                options={{
                  categories,
                  materials: options.materials,
                  properties: options.properties.map((value) => ({
                    value,
                    label: propertyLabel(value),
                  })),
                }}
                state={state}
              />
            </div>
          </aside>

          <div className="lg:col-span-9">
            {result.products.length === 0 ? (
              <CatalogEmptyState resetHref={hasFilters ? resetHref : undefined} />
            ) : (
              <>
                <ul className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
                  {result.products.map((product, i) => (
                    <li key={product.id}>
                      <ProductCard product={product} priority={i === 0} />
                    </li>
                  ))}
                </ul>
                <Pagination
                  page={result.page}
                  totalPages={result.totalPages}
                  query={catalogFilterQuery(state)}
                  className="mt-16"
                />
              </>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
