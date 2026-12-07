import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { pvcWallPanels, site } from "@/lib/site";
import type { HomeMedia } from "./home-types";

type HomeHeroProps = {
  image: HomeMedia;
  subtext: string | null;
  hasPvcCategory: boolean;
};

const DEFAULT_SUBTEXT = "Decorative surfaces, custom fabrication, and installation.";
// Existing CMS records may still contain the first seed's subheading.
const LEGACY_SEED_SUBTEXT =
  "PVC wall panels, stone, and custom fabrication — supplied, fabricated, and installed by one team at 360 Keewatin St.";

export function HomeHero({ image, subtext, hasPvcCategory }: HomeHeroProps) {
  const categoryHref = hasPvcCategory ? pvcWallPanels.href : "/products";
  const cmsSubtext = subtext?.trim();
  const description =
    cmsSubtext && cmsSubtext !== LEGACY_SEED_SUBTEXT ? cmsSubtext : DEFAULT_SUBTEXT;

  return (
    <section aria-labelledby="showroom-title" className="bg-bone pt-[var(--header-h)]">
      <Container className="grid items-center gap-8 py-9 md:py-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12 xl:gap-16">
        <div>
          <p className="text-label flex items-center gap-3 text-ink/75">
            <span aria-hidden className="h-px w-6 bg-brass" />
            Materials showroom · Winnipeg
          </p>
          <h1
            id="showroom-title"
            className="mt-5 max-w-[13ch] text-[clamp(3.25rem,8vw,7rem)] leading-[0.91] font-medium tracking-[-0.075em] text-balance"
          >
            PVC <em className="font-accent">wall panels.</em>
          </h1>
          <p className="mt-6 max-w-[36ch] text-base leading-relaxed text-ink/75 md:text-lg">
            {description}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3 lg:mt-9">
            <Button href={categoryHref} className="max-sm:min-h-12 max-sm:px-4">
              {hasPvcCategory ? "Explore PVC wall panels" : "Explore materials"}
            </Button>
            <Button href="/quote" variant="ghost" className="max-sm:min-h-12 max-sm:px-3.5">
              Request a quote
            </Button>
          </div>
          <Link
            href="/contact"
            className="mt-5 hidden min-h-11 items-center text-sm text-ink/75 underline underline-offset-4 hover:text-ink sm:inline-flex"
          >
            {site.address.street}, {site.address.city}
          </Link>
        </div>

        {image?.url ? (
          <figure className="m-0 min-w-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-media bg-stone lg:aspect-[6/5] xl:aspect-[4/3]">
              <Image
                src={image.url}
                alt={image.alt}
                fill
                priority
                fetchPriority="high"
                sizes="(min-width: 90rem) 48.6rem, (min-width: 80rem) calc(60vw - 5.4rem), (min-width: 64rem) calc(60vw - 4.8rem), (min-width: 48rem) calc(100vw - 5rem), calc(100vw - 3rem)"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-x-4 text-sm text-ink/70">
              {image.placeholder ? <span>Illustration of a wall panel finish</span> : null}
              <Link
                href="/contact"
                className="inline-flex min-h-11 items-center underline underline-offset-4 sm:hidden"
              >
                {site.address.street}, {site.address.city}
              </Link>
            </figcaption>
          </figure>
        ) : (
          <div className="border-t rule pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
            <p className="max-w-sm text-2xl tracking-tight">
              See surfaces and finishes in person at our Winnipeg showroom.
            </p>
          </div>
        )}
      </Container>
    </section>
  );
}
