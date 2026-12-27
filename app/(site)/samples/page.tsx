import type { Metadata } from "next";
import { TrackClick } from "@/components/analytics/TrackClick";
import { SamplesForm } from "@/components/samples/SamplesForm";
import type { SampleProductOption } from "@/components/samples/types";
import { resolveMaterialSelection } from "@/lib/material-selection";
import { getPayloadCached } from "@/lib/payload";
import { buildMetadata } from "@/lib/seo/metadata";
import { site, whatsappLink } from "@/lib/site";
import { samplesRequestMessage } from "@/lib/whatsapp";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "Request Samples",
    description:
      "Request a sample from PKEE to see how the material, colour and finish look in your space.",
    path: "/samples",
  });
}

/**
 * Fetches the published product list for the samples step and resolves the
 * ?product=slug prefill (from product pages and catalog CTAs).
 */
export default async function SamplesPage({ searchParams }: PageProps<"/samples">) {
  const query = await searchParams;
  const { product } = query;
  const productSlug = typeof product === "string" ? product : undefined;

  const payload = await getPayloadCached();
  const { docs } = await payload.find({
    collection: "products",
    where: { _status: { equals: "published" } },
    depth: 0,
    limit: 300,
    sort: "name",
  });

  const products: SampleProductOption[] = docs.map((doc) => ({
    id: String(doc.id),
    name: doc.name,
    colors: doc.colors?.map(({ name }) => name) ?? [],
    finishes: doc.finishes?.map(({ name }) => name) ?? [],
  }));

  const preselectedProduct = docs.find((doc) => doc.slug === productSlug);
  const preselectedProductId = preselectedProduct ? String(preselectedProduct.id) : "";
  const selection = resolveMaterialSelection(query, preselectedProduct);

  return (
    <div className="flex-1 bg-background">
      <div className="mx-auto w-full max-w-3xl px-6 py-20 md:px-10 md:py-28">
        <h1 className="font-serif text-4xl italic text-ink md:text-5xl">Request samples</h1>
        <p className="mt-4 max-w-xl text-foreground/60">
          Choose a product, colour and finish, then tell us where to send up to five samples. We
          check availability and contact you about pickup or delivery. It takes three short steps.
        </p>
        <p className="mt-4 text-sm text-foreground/55">
          <TrackClick
            event="whatsapp_click"
            source="samples"
            href={whatsappLink(samplesRequestMessage())}
          >
            <a
              href={whatsappLink(samplesRequestMessage())}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ask ${site.name} for sample suggestions on WhatsApp at ${site.whatsapp.display}`}
              className="text-brass-text underline-offset-4 hover:underline"
            >
              Ask for help choosing a sample on WhatsApp
            </a>
          </TrackClick>
        </p>

        {preselectedProduct && (
          <p className="mt-6 text-sm text-ink">
            <span className="mr-2 text-ink/70">Selected material</span>
            <strong className="font-semibold">{preselectedProduct.name}</strong>
          </p>
        )}

        <div className="mt-12 rounded-media border border-stone">
          <p className="border-b rule px-6 py-4 text-label text-ink-soft">How samples work</p>
          <ul className="grid gap-x-8 gap-y-4 px-6 py-6 text-sm text-foreground/70 sm:grid-cols-3">
            <li>
              <span className="block text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-ink">
                Quantity
              </span>
              <span className="mt-2 block">Request up to five samples.</span>
            </li>
            <li>
              <span className="block text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-ink">
                Pickup or delivery
              </span>
              <span className="mt-2 block">
                Pick up at {site.address.street} in {site.address.city} or ask about delivery.
              </span>
            </li>
            <li>
              <span className="block text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-ink">
                Sample pricing
              </span>
              <span className="mt-2 block">
                We will confirm any charges when we review your request.
              </span>
            </li>
          </ul>
        </div>

        <div className="mt-12">
          <SamplesForm
            key={JSON.stringify([preselectedProductId, selection.color, selection.finish])}
            products={products}
            materialDefaults={{
              productId: preselectedProductId,
              color: selection.color ?? "",
              finish: selection.finish ?? "",
            }}
            turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null}
          />
        </div>
      </div>
    </div>
  );
}
