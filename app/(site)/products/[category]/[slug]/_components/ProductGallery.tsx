"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { type LightboxImage, ProductLightbox } from "@/components/catalog/ProductLightbox";
import { ViewTransition } from "@/components/motion/view-transition";
import { cn } from "@/lib/utils";

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Product gallery: main stage + thumbnail strip + lightbox. The stage and
 * the lightbox share layoutIds so the clicked image morphs open (shared-
 * element transition); Esc / arrow keys / buttons all operate the lightbox.
 */
export function ProductGallery({
  images,
  layoutIdPrefix,
  transitionName,
  priority = false,
}: {
  images: LightboxImage[];
  layoutIdPrefix: string;
  /** Shared-element morph target for the card → PDP hero transition (R2.1). */
  transitionName: string;
  priority?: boolean;
}) {
  const [active, setActive] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const current = images[active];

  if (!current) return null;

  return (
    <div>
      <button
        type="button"
        onClick={() => setLightboxIndex(active)}
        aria-label={`Open image viewer: ${current.alt}`}
        className="group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-media bg-stone/40"
      >
        <ViewTransition name={transitionName} default="none" share="morph">
          <motion.div
            key={current.src}
            layoutId={`${layoutIdPrefix}-${active}`}
            className="absolute inset-0"
            transition={{ duration: 0.6, ease: EXPO }}
          >
            <Image
              src={current.src}
              alt={current.alt}
              fill
              priority={priority && active === 0}
              fetchPriority={priority && active === 0 ? "high" : undefined}
              sizes="(min-width: 90rem) 40.5rem, (min-width: 80rem) calc(50vw - 4.5rem), (min-width: 64rem) calc(50vw - 4rem), (min-width: 48rem) calc(100vw - 5rem), calc(100vw - 3rem)"
              className="object-cover motion-safe:transition-transform motion-safe:duration-1000 motion-safe:ease-out-expo motion-safe:group-hover:scale-[1.03]"
            />
          </motion.div>
        </ViewTransition>
        <span
          aria-hidden
          className="absolute right-4 bottom-4 rounded-action bg-ink/85 px-4 py-2 text-xs font-medium text-bone"
        >
          View full size
        </span>
      </button>

      {images.length > 1 && (
        <ul className="mt-3 flex gap-3 overflow-x-auto p-1.5" aria-label="Product images">
          {images.map((image, i) => (
            <li key={image.src} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}: ${image.alt}`}
                aria-current={i === active}
                className={cn(
                  "relative block h-20 w-16 overflow-hidden rounded-xl border",
                  i === active ? "border-ink ring-1 ring-ink" : "border-stone hover:border-ink/40",
                )}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="64px"
                  className="object-cover"
                  aria-hidden
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      <ProductLightbox
        images={images}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => {
          setLightboxIndex(next);
          setActive(next);
        }}
        layoutIdPrefix={layoutIdPrefix}
      />
    </div>
  );
}
