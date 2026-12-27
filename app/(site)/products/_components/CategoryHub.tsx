import Image from "next/image";
import Link from "next/link";
import { pvcWallPanels } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { Media, ProductCategory } from "@/payload-types";

/** First sentence of a CMS intro, used as the one-line category explainer. */
export function oneLineIntro(intro: string | null | undefined): string | null {
  if (!intro?.trim()) return null;
  const [first] = intro.trim().split(/(?<=[.!?])\s/);
  return first ?? null;
}

function asImage(value: ProductCategory["heroImage"]): Media | null {
  return typeof value === "object" && value !== null ? value : null;
}

/**
 * Category map shown above the full library when no filter is active.
 * PVC Wall Panels (the signature category) always leads. Copy comes from
 * the CMS category intro; nothing is hard-coded here.
 */
export function CategoryHub({ categories }: { categories: ProductCategory[] }) {
  if (categories.length === 0) return null;
  const ordered = [...categories].sort(
    (a, b) => Number(b.slug === pvcWallPanels.slug) - Number(a.slug === pvcWallPanels.slug),
  );

  return (
    <section aria-labelledby="category-hub-heading" className="mt-10 lg:mt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="category-hub-heading" className="m-0 text-2xl font-medium tracking-tight text-ink">
          Start with a category
        </h2>
        <p className="text-sm text-ink/70">
          Not sure what you need? Each category explains what it is.
        </p>
      </div>
      <ul className="mt-8 grid grid-cols-1 gap-px border rule sm:grid-cols-2 xl:grid-cols-4">
        {ordered.map((category) => {
          const image = asImage(category.heroImage);
          const src = image?.sizes?.card?.url ?? image?.url;
          const explainer = oneLineIntro(category.intro);
          const isSignature = category.slug === pvcWallPanels.slug;
          return (
            <li
              key={category.id}
              className={cn("bg-bone", isSignature && "sm:col-span-2 xl:col-span-2")}
            >
              <Link
                href={`/products/${category.slug}`}
                className="group flex h-full flex-col gap-5 p-5 transition-colors duration-300 hover:bg-stone/25 sm:p-6"
              >
                <div
                  className={cn(
                    "relative w-full overflow-hidden rounded-media bg-stone/40",
                    isSignature ? "aspect-[16/9]" : "aspect-[4/3]",
                  )}
                >
                  {src ? (
                    <Image
                      src={src}
                      alt={image?.alt || category.name}
                      fill
                      sizes={
                        isSignature
                          ? "(min-width: 1280px) 50vw, 100vw"
                          : "(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                      }
                      className="object-cover motion-safe:transition-transform motion-safe:duration-1000 motion-safe:ease-out-expo motion-safe:group-hover:scale-105"
                    />
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  {isSignature && (
                    <p className="text-label text-brass-text">Our signature category</p>
                  )}
                  <h3 className="text-xl font-medium tracking-tight text-ink">{category.name}</h3>
                  {explainer && <p className="text-sm leading-relaxed text-ink/70">{explainer}</p>}
                  <span className="mt-auto pt-2 text-xs uppercase tracking-[0.12em] text-brass-text">
                    Explore {category.name} →
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
