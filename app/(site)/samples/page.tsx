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
        <p className="text-label text-brass">Samples</p>
        <h1 className="mt-4 font-serif text-4xl italic text-ink md:text-5xl">
          Feel it before you commit.
        </h1>
        <p className="mt-4 max-w-xl text-foreground/60">
          Compare colours and finishes in your own light. Choose a material and tell us where you
          need the samples.
        </p>
        <p className="mt-4 text-sm text-foreground/55">
          Not sure which to pick?{" "}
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
              className="text-brass underline-offset-4 hover:underline"
            >
              Send us photos of your space on WhatsApp
            </a>
          </TrackClick>{" "}
          and we&rsquo;ll suggest matches.
        </p>

        {preselectedProduct && (
          <p className="mt-6 text-sm text-ink">
            <span className="mr-2 text-ink/70">Selected material</span>
            <strong className="font-semibold">{preselectedProduct.name}</strong>
          </p>
        )}

        <div className="mt-12 border border-stone">
          <p className="border-b rule px-6 py-4 text-label text-ink/55">How samples work</p>
          <ul className="grid gap-x-8 gap-y-4 px-6 py-6 text-sm text-foreground/70 sm:grid-cols-3">
            <li>
              <span className="block text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-ink">
                Up to 5 per request
              </span>
              <span className="mt-2 block">
                Choose how many samples you need in the form below.
              </span>
            </li>
            <li>
              <span className="block text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-ink">
                Pickup or delivery
              </span>
              <span className="mt-2 block">
                Pick up at {site.address.street}, {site.address.city}. Our team can also confirm
                delivery options.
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
