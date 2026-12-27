import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Track } from "@/components/analytics/Track";
import { TrackClick } from "@/components/analytics/TrackClick";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Chip } from "@/components/ui/Chip";
import { Container } from "@/components/ui/Container";
import { SpecRow } from "@/components/ui/SpecRow";
import {
  applicationLabel,
  asMedia,
  getProductBySlug,
  listProjectsUsingProduct,
  listRelatedProducts,
  listSolutionSlugs,
  propertyLabel,
} from "@/lib/queries/products";
import { listProductTestimonials } from "@/lib/queries/testimonials";
import { breadcrumbJsonLd, JsonLd, mediaAbsoluteUrl, productJsonLd } from "@/lib/seo/JsonLd";
import { buildMetadata } from "@/lib/seo/metadata";
import { site, whatsappLink } from "@/lib/site";
import { productInquiryMessage } from "@/lib/whatsapp";
import type { Media, Product } from "@/payload-types";
import { ProductGallery } from "./_components/ProductGallery";
import { ProductInquiry } from "./_components/ProductInquiry";
import { ProjectsStrip } from "./_components/ProjectsStrip";
import { TestimonialsStrip } from "./_components/TestimonialsStrip";

export async function generateMetadata({
  params,
}: PageProps<"/products/[category]/[slug]">): Promise<Metadata> {
  const { category, slug } = await params;
  const product = await getProductBySlug(category, slug);
  if (!product) return {};
  return buildMetadata({
    title: product.seo?.metaTitle ?? product.name,
    description:
      product.seo?.metaDescription ??
      product.summary ??
      `View ${product.name} at PKEE Constructions in Winnipeg. See finishes, dimensions and sample options.`,
    path: `/products/${category}/${product.slug}`,
    image: mediaAbsoluteUrl(product.seo?.ogImage ?? asMedia(product.heroImage)),
  });
}

/** Lexical richText → plain paragraphs (specs are real text, not images). */
function descriptionToText(description: Product["description"]): string[] {
  if (!description?.root?.children) return [];
  const paragraphs: string[] = [];
  for (const node of description.root.children as {
    type?: string;
    children?: { text?: string }[];
  }[]) {
    if (node.type !== "paragraph" || !node.children) continue;
    const text = node.children
      .map((child) => child.text ?? "")
      .join("")
      .trim();
    if (text) paragraphs.push(text);
  }
  return paragraphs;
}

export default async function ProductPage({ params }: PageProps<"/products/[category]/[slug]">) {
  const { category: categorySlug, slug } = await params;
  const product = await getProductBySlug(categorySlug, slug);
  if (!product) notFound();

  const category = typeof product.category === "object" ? product.category : null;

  const [related, projects, testimonials, solutionSlugs] = await Promise.all([
    listRelatedProducts(product),
    listProjectsUsingProduct(product.id, 4),
    listProductTestimonials(product, 3),
    listSolutionSlugs(),
  ]);

  const hero = asMedia(product.heroImage);
  const galleryMedia = (product.gallery ?? [])
    .map((g) => asMedia(g as number | Media))
    .filter((m): m is Media => m !== null);
  const images = [hero, ...galleryMedia]
    .filter((m): m is Media => m !== null && Boolean(m.url))
    .map((m) => ({
      src: m.sizes?.hero?.url ?? m.url ?? "",
      alt: m.alt || product.name,
      width: m.width,
      height: m.height,
    }));

  // Specs we do not have on record are shown as "Confirm with our team" rather
  // than left out, so a shopper knows the detail exists and how to get it.
  const CONFIRM = "Confirm with our team";
  const specRows: { label: string; value: string }[] = [
    { label: "Material", value: product.material || CONFIRM },
    {
      label: "Sizes",
      value: product.sizes?.length ? product.sizes.map((s) => s.size).join(" · ") : CONFIRM,
    },
    { label: "Thickness", value: product.thickness || CONFIRM },
  ];
  if (product.cuttingMethod) {
    specRows.push({ label: "Cutting method", value: product.cuttingMethod });
  }
  if (product.properties?.length) {
    specRows.push({
      label: "Properties",
      value: product.properties.map(propertyLabel).join(" · "),
    });
  }

  const badges = [
    product.indoorOutdoor === "both"
      ? "Indoor & Outdoor"
      : product.indoorOutdoor
        ? product.indoorOutdoor === "indoor"
          ? "Indoor use"
          : "Outdoor rated"
        : null,
    product.backlit ? "Backlit ready" : null,
    product.customizable ? "Customizable" : null,
  ].filter((b): b is string => b !== null);

  const description = descriptionToText(product.description);
  const applications = (product.applications ?? []).map((app) => ({
    value: app,
    label: applicationLabel(app),
    // Only link to room pages that are actually published (no dead-end chips).
    href: solutionSlugs.has(app) ? `/solutions/${app}` : null,
  }));
  const finishes = (product.finishes ?? []).map((f) => ({ name: f.name, hex: f.swatch }));
  const colors = (product.colors ?? []).map((c) => ({ name: c.name, hex: c.hex }));

  return (
    <div className="flex-1 pb-28 md:pb-0">
      <Track event="product_view" properties={{ product: product.slug, category: categorySlug }} />
      <JsonLd
        data={[
          productJsonLd(product),
          breadcrumbJsonLd([
            { name: "Products", path: "/products" },
            { name: category?.name ?? categorySlug, path: `/products/${categorySlug}` },
            { name: product.name, path: `/products/${categorySlug}/${product.slug}` },
          ]),
        ]}
      />

      {/* Breadcrumb */}
      <Container className="pt-28 md:pt-32">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.12em] text-ink/45">
            <li>
              <Link
                href="/products"
                className="transition-colors duration-300 hover:text-brass-text"
              >
                Products
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link
                href={`/products/${categorySlug}`}
                className="transition-colors duration-300 hover:text-brass-text"
              >
                {category?.name ?? categorySlug}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-ink">
              {product.name}
            </li>
          </ol>
        </nav>
      </Container>

      {/* Gallery + info */}
      <Container className="py-10 md:py-14">
        <div className="grid grid-cols-1 gap-x-12 gap-y-8 lg:grid-cols-2 xl:gap-x-16">
          <div className="lg:col-start-2 lg:row-start-1">
            <h1 className="text-4xl font-medium tracking-tight text-ink md:text-6xl">
              {product.name}
            </h1>
            {product.summary && (
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/75 md:text-lg">
                {product.summary}
              </p>
            )}
          </div>
          <div className="min-w-0 lg:sticky lg:top-28 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start">
            <ProductGallery
              images={images}
              layoutIdPrefix={`product-${product.id}`}
              transitionName={`pkee-product-${product.slug}`}
              priority
            />
          </div>

          <div className="lg:col-start-2 lg:row-start-2">
            {badges.length > 0 && (
              <ul className="flex flex-wrap gap-2.5" aria-label="Product attributes">
                {badges.map((badge) => (
                  <li key={badge}>
                    <Chip>{badge}</Chip>
                  </li>
                ))}
              </ul>
            )}

            <ProductInquiry productSlug={product.slug} finishes={finishes} colors={colors}>
              <p className="mt-3 text-xs text-ink/55">
                <TrackClick
                  event="whatsapp_click"
                  source={`product:${product.slug}`}
                  href={whatsappLink(productInquiryMessage({ name: product.name }))}
                >
                  <a
                    href={whatsappLink(productInquiryMessage({ name: product.name }))}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ask about ${product.name} on WhatsApp at ${site.whatsapp.display}`}
                    className="text-ink underline underline-offset-4"
                  >
                    Ask about this material on WhatsApp
                  </a>
                </TrackClick>
              </p>
            </ProductInquiry>

            <section className="mt-12 border-t rule pt-10" aria-labelledby="about-heading">
              <h2 id="about-heading" className="text-label text-brass-text">
                About this material
              </h2>
              <div className="mt-5 max-w-xl space-y-4">
                {description.length > 0 ? (
                  description.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 32)}
                      className="m-0 text-[0.95rem] leading-relaxed text-ink/70"
                    >
                      {paragraph}
                    </p>
                  ))
                ) : (
                  <p className="m-0 text-[0.95rem] leading-relaxed text-ink/70">
                    Full product details are confirmed with our team when you request a quote.
                  </p>
                )}
              </div>
            </section>

            <section className="mt-12" aria-labelledby="specs-heading">
              <h2 id="specs-heading" className="text-label text-brass-text">
                Specifications
              </h2>
              <dl className="mt-4">
                {specRows.map((row) => (
                  <SpecRow key={row.label} label={row.label} value={row.value} />
                ))}
              </dl>
              <p className="mt-4 text-sm leading-relaxed text-ink/65">
                Confirm exact specs with our team before you commit to a quote.
              </p>
            </section>

            {applications.length > 0 && (
              <section className="mt-12" aria-labelledby="use-heading">
                <h2 id="use-heading" className="text-label text-brass-text">
                  Where to use it
                </h2>
                <ul className="mt-4 flex flex-wrap gap-2.5">
                  {applications.map((app) => (
                    <li key={app.value}>
                      {app.href ? (
                        <Link
                          href={app.href}
                          className="transition-opacity duration-300 hover:opacity-70"
                        >
                          <Chip>{app.label}</Chip>
                        </Link>
                      ) : (
                        <Chip>{app.label}</Chip>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </Container>

      {/* Related products */}
      {related.length > 0 && (
        <section className="border-t rule">
          <Container className="py-16 md:py-20">
            <p className="text-label text-brass-text">Keep exploring</p>
            <h2 className="mt-3 text-3xl font-medium tracking-tight text-ink md:text-4xl">
              You may <em className="font-serif italic">also like.</em>
            </h2>
            <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <li key={item.id}>
                  <ProductCard product={item} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <ProjectsStrip projects={projects} />

      <TestimonialsStrip testimonials={testimonials} />
    </div>
  );
}
