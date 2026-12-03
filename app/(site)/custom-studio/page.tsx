import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { TrackClick } from "@/components/analytics/TrackClick";
import {
  CapabilityGallery,
  type StudioCapability,
} from "@/components/custom-studio/CapabilityGallery";
import { CustomStudioWizard } from "@/components/custom-studio/CustomStudioWizard";
import { ImageReveal } from "@/components/motion/ImageReveal";
import { ProjectBeforeAfter } from "@/components/projects/ProjectBeforeAfter";
import { FALLBACK_BASE_MATERIALS } from "@/lib/customStudio";
import { getPayloadCached } from "@/lib/payload";
import { buildMetadata } from "@/lib/seo/metadata";
import { site, whatsappLink } from "@/lib/site";
import { customStudioInquiryMessage } from "@/lib/whatsapp";
import type { Media, Product, ProductCategory, Project } from "@/payload-types";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "Custom Studio",
    description:
      "Share a design for custom walls, doors, cabinets, or backlit panels with the PKEE Custom Studio in Winnipeg.",
    path: "/custom-studio",
  });
}

/** Static capability copy; imagery resolved from ProductCategories below. */
const CAPABILITY_DEFS: Array<{
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  categorySlugs: string[];
}> = [
  {
    slug: "feature-walls",
    title: "Feature Walls",
    eyebrow: "Signature",
    description: "Feature walls made with panels, stone, or integrated lighting.",
    categorySlugs: ["feature-walls", "pvc-wall-panels"],
  },
  {
    slug: "custom-doors",
    title: "Doors & Cabinets",
    eyebrow: "Refaced",
    description: "Stone, louvered, fluted, or 3D finishes for existing doors and cabinets.",
    categorySlugs: ["custom-doors"],
  },
  {
    slug: "mandir-darbar",
    title: "Mandir & Darbar",
    eyebrow: "Handcrafted",
    description: "Carved stone mandirs and darbar walls with options for lighting and storage.",
    categorySlugs: ["mandir-darbar"],
  },
  {
    slug: "3d-parametric",
    title: "3D Parametric",
    eyebrow: "CNC-cut",
    description: "Custom-cut wall reliefs with waves, ripples, or geometric patterns.",
    categorySlugs: ["3d-parametric"],
  },
  {
    slug: "custom-stone",
    title: "Custom Stone",
    eyebrow: "Fabricated",
    description: "Stone cut to order for fireplace surrounds, counters, columns, and cladding.",
    categorySlugs: ["hd-stone", "faux-nano-stone", "faux-crystalline-stone", "artificial-stone"],
  },
  {
    slug: "backlit-panels",
    title: "Backlit Panels",
    eyebrow: "Integrated light",
    description: "Translucent panels with integrated LED lighting.",
    categorySlugs: ["led-profiles", "customized-decor-sheet"],
  },
];

const PROCESS_STEPS: Array<[string, string]> = [
  ["Upload", "Share a sketch or photo with your request."],
  ["Design", "Review the materials, dimensions, and finishes with our team."],
  ["Fabricate", "We cut and finish the piece to the agreed design."],
  ["Install", "Our team fits the finished piece on site."],
];

function isPopulated<T>(value: number | T | null | undefined): value is T {
  return typeof value === "object" && value !== null;
}

/** Distinct material values from published Products — drives the wizard's base-material select. */
async function listBaseMaterials(): Promise<string[]> {
  try {
    const payload = await getPayloadCached();
    const { docs } = await payload.find({
      collection: "products",
      where: { material: { not_equals: null } },
      limit: 100,
    });
    const materials = new Set<string>();
    for (const product of docs as Product[]) {
      const material = product.material?.trim();
      if (material) materials.add(material);
    }
    return materials.size > 0 ? [...materials].sort() : [...FALLBACK_BASE_MATERIALS];
  } catch {
    return [...FALLBACK_BASE_MATERIALS];
  }
}

async function getCapabilities(): Promise<StudioCapability[]> {
  let categories: ProductCategory[] = [];
  try {
    const payload = await getPayloadCached();
    const result = await payload.find({ collection: "product-categories", limit: 100, depth: 1 });
    categories = result.docs as ProductCategory[];
  } catch {
    categories = [];
  }

  return CAPABILITY_DEFS.map((def) => {
    const category = def.categorySlugs
      .map((slug) => categories.find((candidate) => candidate.slug === slug))
      .find((candidate) => candidate !== undefined);
    const hero = category && isPopulated<Media>(category.heroImage) ? category.heroImage : null;
    return {
      slug: def.slug,
      title: def.title,
      eyebrow: def.eyebrow,
      description: def.description,
      image: hero?.url
        ? { url: hero.url, alt: hero.alt ?? `${def.title} by PKEE Constructions` }
        : null,
    };
  });
}

/** One published project with a real before/after pair — drives the transformation slider. */
async function findBeforeAfterProject(): Promise<Project | null> {
  try {
    const payload = await getPayloadCached();
    const { docs } = await payload.find({
      collection: "projects",
      where: {
        and: [
          { _status: { equals: "published" } },
          { beforeImage: { exists: true } },
          { afterImage: { exists: true } },
        ],
      },
      limit: 1,
      depth: 1,
      overrideAccess: false,
    });
    return (docs[0] as Project | undefined) ?? null;
  } catch {
    return null;
  }
}

function JsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "PKEE Constructions Custom Studio",
    description:
      "Design, fabrication, and installation of custom walls, doors, stonework, and backlit panels in Winnipeg.",
    url: "https://www.pkeeconstructions.ca/custom-studio",
    isPartOf: { "@type": "WebSite", name: "PKEE Constructions" },
    about: {
      "@type": "LocalBusiness",
      name: "PKEE Constructions",
      address: {
        "@type": "PostalAddress",
        streetAddress: "360 Keewatin St",
        addressLocality: "Winnipeg",
        addressRegion: "MB",
        addressCountry: "CA",
      },
    },
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.pkeeconstructions.ca" },
      {
        "@type": "ListItem",
        position: 2,
        name: "Custom Studio",
        item: "https://www.pkeeconstructions.ca/custom-studio",
      },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD structured data.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD structured data.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
    </>
  );
}

export default async function CustomStudioPage() {
  const [capabilities, materials, beforeAfterProject] = await Promise.all([
    getCapabilities(),
    listBaseMaterials(),
    findBeforeAfterProject(),
  ]);

  return (
    <div className="flex-1 bg-background">
      <JsonLd />

      {/* Editorial hero */}
      <section className="mx-auto w-full max-w-5xl px-6 pt-20 pb-16 md:px-10 md:pt-28">
        <p className="text-label text-brass">Custom Studio</p>
        <h1 className="mt-4 max-w-3xl font-serif text-4xl italic text-ink md:text-6xl">
          Your design, <em className="font-accent">fabricated.</em>
        </h1>
        <p className="mt-6 max-w-2xl text-foreground/60">
          Bring a sketch, photo, or idea. We design, fabricate, and install custom pieces for your
          space.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href="#upload"
            className="inline-flex h-14 items-center rounded-[2px] bg-ink px-8 text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-bone transition-colors hover:bg-charcoal"
          >
            Upload your design
          </a>
          <Link
            href="/consultation?type=showroom"
            className="inline-flex h-14 items-center rounded-[2px] border border-stone px-8 text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink"
          >
            Book a designer
          </Link>
        </div>
      </section>

      {/* Atmospheric hero image (placeholder-safe) */}
      <section className="mx-auto w-full max-w-5xl px-6 pb-20 md:px-10">
        <ImageReveal className="aspect-[16/9]">
          {capabilities[0]?.image ? (
            <Image
              src={capabilities[0].image.url}
              alt={capabilities[0].image.alt}
              fill
              priority
              sizes="(min-width: 1024px) 60rem, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-charcoal" aria-hidden="true" />
          )}
        </ImageReveal>
      </section>

      <CapabilityGallery capabilities={capabilities} />

      {/* Process */}
      <section className="border-t rule">
        <div className="mx-auto w-full max-w-5xl px-6 py-20 md:px-10 md:py-28">
          <h2 className="font-serif text-4xl italic text-ink md:text-5xl">
            From design to <em className="font-accent">installation</em>
          </h2>
          <dl className="mt-12">
            {PROCESS_STEPS.map(([label, value], index) => (
              <div
                key={label}
                className="grid gap-2 border-t py-6 rule sm:grid-cols-12 sm:items-baseline"
              >
                <dt className="text-label text-brass sm:col-span-2">
                  {index + 1}. {label}
                </dt>
                <dd className="text-foreground/75 sm:col-span-10">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Raw wall → finished feature wall (skipped when no seeded pair) */}
      {beforeAfterProject ? (
        <ProjectBeforeAfter
          project={{
            title: beforeAfterProject.title,
            slug: beforeAfterProject.slug,
            location: beforeAfterProject.location,
            beforeImage:
              typeof beforeAfterProject.beforeImage === "object"
                ? beforeAfterProject.beforeImage
                : null,
            afterImage:
              typeof beforeAfterProject.afterImage === "object"
                ? beforeAfterProject.afterImage
                : null,
          }}
        />
      ) : null}

      {/* Upload wizard */}
      <section id="upload" className="border-t rule scroll-mt-24">
        <div className="mx-auto w-full max-w-3xl px-6 py-20 md:px-10 md:py-28">
          <h2 className="font-serif text-4xl italic text-ink md:text-5xl">Upload your design</h2>
          <p className="mt-4 max-w-xl text-foreground/60">
            Tell us what you want to make and attach a reference if you have one.
          </p>
          <p className="mt-4 text-sm text-foreground/55">
            Sketch not ready?{" "}
            <TrackClick
              event="whatsapp_click"
              source="custom-studio"
              href={whatsappLink(customStudioInquiryMessage())}
            >
              <a
                href={whatsappLink(customStudioInquiryMessage())}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat with the ${site.name} Custom Studio on WhatsApp at ${site.whatsapp.display}`}
                className="text-brass underline-offset-4 hover:underline"
              >
                Describe your idea on WhatsApp
              </a>
            </TrackClick>
          </p>

          <div className="mt-12">
            <CustomStudioWizard
              materials={materials}
              turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null}
            />
          </div>
        </div>
      </section>

      {/* Designer CTA */}
      <section className="border-t rule">
        <div className="mx-auto w-full max-w-3xl px-6 py-16 md:px-10">
          <h2 className="text-label text-ink/55">Prefer to design together?</h2>
          <p className="mt-4 text-foreground/80">
            Review samples and finishes with a designer at 360 Keewatin St in Winnipeg.
          </p>
          <Link
            href="/consultation?type=showroom"
            className="mt-10 inline-flex h-14 items-center rounded-[2px] bg-ink px-8 text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-bone transition-colors hover:bg-charcoal"
          >
            Book a designer
          </Link>
        </div>
      </section>
    </div>
  );
}
