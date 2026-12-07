import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import type { CategoryCard } from "./home-types";

type CollectionsExplorerProps = {
  categories: CategoryCard[];
};

export function CollectionsExplorer({ categories }: CollectionsExplorerProps) {
  return (
    <section className="border-t rule bg-bone py-16 md:py-24" aria-labelledby="materials-heading">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="materials-heading" className="text-4xl font-medium tracking-tight sm:text-5xl">
            Explore by <em className="font-accent">material</em>
          </h2>
          <Link
            className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
            href="/products"
          >
            View the full material library
          </Link>
        </div>
        <ul
          className="mt-8 flex snap-x gap-5 overflow-x-auto pb-3 md:gap-7"
          aria-label="Material families"
        >
          {categories.map((category) => (
            <li key={category.slug} className="w-[min(68vw,15rem)] shrink-0 snap-start">
              <Link
                href={`/products/${category.slug}`}
                aria-label={category.name}
                className="group block rounded-media"
              >
                <span className="relative block aspect-[4/5] overflow-hidden rounded-media bg-stone">
                  {category.image?.url && (
                    <Image
                      src={category.image.url}
                      alt={category.image.alt || category.name}
                      fill
                      sizes="(min-width: 360px) 15rem, 68vw"
                      className="object-cover motion-safe:transition-transform motion-safe:duration-1000 motion-safe:ease-out-expo motion-safe:group-hover:scale-105"
                    />
                  )}
                </span>
                <span className="mt-3 block text-base font-medium underline-offset-4 group-hover:underline">
                  {category.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
