import type { Metadata } from "next";
import { Track } from "@/components/analytics/Track";
import { TrackClick } from "@/components/analytics/TrackClick";
import { QuoteWizard } from "@/components/quote/QuoteWizard";
import type { CategoryOption, PreselectedProduct, ProductOption } from "@/components/quote/types";
import { resolveMaterialSelection } from "@/lib/material-selection";
import { getPayloadCached } from "@/lib/payload";
import { buildMetadata } from "@/lib/seo/metadata";
import { site, whatsappLink } from "@/lib/site";
import { quoteStartMessage } from "@/lib/whatsapp";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "Request a Quote",
    description:
      "Request a project quote from PKEE. Share your material, dimensions and timeline so our team can review the work.",
    path: "/quote",
  });
}

/**
 * Fetches the lightweight product list for the material step and resolves
 * the ?product=slug prefill (from product pages and "Get this look" CTAs).
 */
export default async function QuotePage({ searchParams }: PageProps<"/quote">) {
  const query = await searchParams;
  const { product } = query;
  const productSlug = typeof product === "string" ? product : undefined;

  const payload = await getPayloadCached();
  const { docs } = await payload.find({
    collection: "products",
    where: { _status: { equals: "published" } },
    depth: 1,
    limit: 300,
    sort: "name",
  });

  const products: ProductOption[] = docs.flatMap((doc) => {
    const category =
      typeof doc.category === "object" && doc.category !== null ? doc.category : null;
    return [
      {
        name: doc.name,
        slug: doc.slug,
        category: category?.name ?? null,
        categorySlug: category?.slug ?? null,
      },
    ];
  });

  const categoryMap = new Map<string, CategoryOption>();
  for (const entry of products) {
    if (entry.categorySlug && entry.category && !categoryMap.has(entry.categorySlug)) {
      categoryMap.set(entry.categorySlug, { name: entry.category, slug: entry.categorySlug });
    }
  }

  let preselected: PreselectedProduct | null = null;
  if (productSlug) {
    const match = products.find((entry) => entry.slug === productSlug) ?? null;
    if (match) {
      preselected = {
        name: match.name,
        slug: match.slug,
        categorySlug: match.categorySlug,
        ...resolveMaterialSelection(
          query,
          docs.find((doc) => doc.slug === match.slug),
        ),
      };
    }
  }

  const entryKey = JSON.stringify([preselected?.slug, preselected?.finish, preselected?.color]);

  return (
    <div className="flex-1 bg-background">
      <Track
        event="quote_start"
        properties={{ product: productSlug ?? null, preselected: Boolean(preselected) }}
      />
      <div className="mx-auto w-full max-w-3xl px-6 py-20 md:px-10 md:py-28">
        <h1 className="font-serif text-4xl italic text-ink md:text-5xl">Request a quote</h1>
        <p className="mt-4 max-w-xl text-foreground/60">
          Tell us about your project and our team will review it and follow up with you. Only your
          name and email are required. You can skip anything you are not sure about.
        </p>
        <ol className="mt-6 flex max-w-xl list-decimal flex-col gap-1 pl-5 text-sm text-foreground/60">
          <li>Your details and project</li>
          <li>Material, size and any extras</li>
          <li>Photos or plans (optional), then review and send</li>
        </ol>
        <p className="mt-6 text-sm text-foreground/55">
          Prefer to talk first? Call{" "}
          <a href={site.phone.href} className="text-brass-text underline-offset-4 hover:underline">
            {site.phone.display}
          </a>
          .{" "}
        </p>
        <p className="mt-4 text-sm text-foreground/55">
          <TrackClick
            event="whatsapp_click"
            source="quote"
            href={whatsappLink(quoteStartMessage())}
          >
            <a
              href={whatsappLink(quoteStartMessage())}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Start a WhatsApp quote chat with ${site.name} at ${site.whatsapp.display}`}
              className="text-brass-text underline-offset-4 hover:underline"
            >
              Start your quote on WhatsApp
            </a>
          </TrackClick>
        </p>

        {preselected && (
          <p className="mt-6 text-sm text-ink">
            <span className="mr-2 text-ink/70">Selected material</span>
            <strong className="font-semibold">{preselected.name}</strong>
          </p>
        )}

        <div className="mt-12">
          <QuoteWizard
            key={entryKey}
            entryKey={entryKey}
            products={products}
            categories={[...categoryMap.values()]}
            preselected={preselected}
            turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null}
          />
        </div>
      </div>
    </div>
  );
}
