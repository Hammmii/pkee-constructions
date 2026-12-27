import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "@/components/motion/view-transition";
import { cn } from "@/lib/utils";
import type { Media, Product, ProductCategory } from "@/payload-types";

export type ProductCardProduct = Pick<Product, "name" | "slug" | "summary" | "featured"> & {
  category: number | ProductCategory;
  heroImage: number | Media;
};

type ProductCardProps = {
  product: ProductCardProduct;
  /** Category slug override (used when the relation is unpopulated). */
  categorySlug?: string;
  priority?: boolean;
  className?: string;
};

function resolveCategory(
  category: ProductCardProduct["category"],
): { slug: string; name: string } | null {
  if (typeof category === "object" && category !== null) {
    return { slug: category.slug, name: category.name };
  }
  return null;
}

/**
 * Catalog card recipe (design system §6): 4:5 image, slow hover zoom 1.05
 * with a rounded image and a title on the page surface. The entire card
 * remains one link on touch and keyboard.
 */
export function ProductCard({ product, categorySlug, priority, className }: ProductCardProps) {
  const category = resolveCategory(product.category);
  const href = `/products/${categorySlug ?? category?.slug ?? ""}/${product.slug}`;
  const image = typeof product.heroImage === "object" ? product.heroImage : null;
  const src = image?.sizes?.card?.url ?? image?.url;
  const alt = image?.alt || product.name;

  return (
    <Link
      href={href}
      className={cn("group block rounded-media", className)}
      aria-label={product.name}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-media bg-stone/40">
        {src ? (
          /* Shared-element morph → PDP hero (R2.1): the browser animates
               this card image into the PDP hero, which carries the same
               `pkee-product-{slug}` name. */
          <ViewTransition name={`pkee-product-${product.slug}`} default="none" share="morph">
            <Image
              src={src}
              alt={alt}
              fill
              priority={priority}
              fetchPriority={priority ? "high" : undefined}
              decoding={priority ? "sync" : "async"}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, calc(100vw - 3rem)"
              className="object-cover motion-safe:transition-transform motion-safe:duration-1000 motion-safe:ease-out-expo motion-safe:group-hover:scale-105"
            />
          </ViewTransition>
        ) : (
          <div className="flex h-full items-center justify-center p-8 text-center">
            <span className="text-label text-ink-soft">{product.name}</span>
          </div>
        )}
      </div>
      <div className="mt-5">
        {category && <p className="text-label text-ink-soft">{category.name}</p>}
        <h3 className="mt-1.5 text-lg font-medium tracking-tight text-ink">
          <span className="relative">
            {product.name}
            <span
              aria-hidden
              className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-brass motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out-expo group-hover:scale-x-100 group-focus-visible:scale-x-100"
            />
          </span>
        </h3>
        {product.summary && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink/70">{product.summary}</p>
        )}
        <p className="mt-3 text-xs uppercase tracking-[0.12em] text-brass-text" aria-hidden>
          View details →
        </p>
      </div>
    </Link>
  );
}
