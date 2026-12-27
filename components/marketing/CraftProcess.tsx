"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { HomeMedia } from "./home-types";

const CHAPTERS: Array<{ label: string; title: string; body: string }> = [
  {
    label: "01",
    title: "Choose in the showroom",
    body: "Walk through our Winnipeg showroom at 360 Keewatin St, compare finishes, and buy the materials you like.",
  },
  {
    label: "02",
    title: "We fabricate to your size",
    body: "Custom sizes, shapes, and feature walls cut to the measurements of your space.",
  },
  {
    label: "03",
    title: "We install it on your wall",
    body: "Our own team installs the finished pieces, so one team carries the project from start to finish.",
  },
];

type CraftProcessProps = {
  /** Seeded project imagery that flies in beside each chapter. */
  primary: HomeMedia;
  secondary: HomeMedia;
};

/**
 * Scrollytelling chapter story. The chapter column pins while the materials
 * fly in on scroll, and a brass progress rule fills across the section.
 *
 * Progressive enhancement: everything renders fully visible on the server.
 * GSAP only runs on desktop with motion allowed, and only animates transform
 * and opacity. Mobile, reduced-motion and no-JS visitors see the static story.
 */
export function CraftProcess({ primary, secondary }: CraftProcessProps) {
  const scope = useRef<HTMLElement>(null);
  const images = [primary, secondary].filter(
    (image, i, all) =>
      image?.url != null && all.findIndex((other) => other?.url === image.url) === i,
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: new CMS image URLs replace the DOM elements targeted by GSAP.
  useEffect(() => {
    const section = scope.current;
    if (!section) return;
    const root: HTMLElement = section;

    const desktop = window.matchMedia(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
    );
    let disposed = false;
    let context: { revert(): void } | undefined;

    async function update() {
      if (!desktop.matches) {
        context?.revert();
        context = undefined;
        return;
      }
      const { gsap, ScrollTrigger, initGsap } = await import("@/lib/gsap");
      if (disposed || !desktop.matches || context) return;
      initGsap();

      context = gsap.context(() => {
        // Materials fly in and settle: transform and opacity only.
        const panels = root.querySelectorAll<HTMLElement>("[data-panel]");
        panels.forEach((panel, i) => {
          gsap.fromTo(
            panel,
            { y: 140, opacity: 0, rotate: i % 2 === 0 ? 3 : -3 },
            {
              y: 0,
              opacity: 1,
              rotate: 0,
              duration: 1.2,
              ease: "power3.out",
              scrollTrigger: {
                trigger: panel,
                start: "top 88%",
                toggleActions: "play none none reverse",
              },
            },
          );
        });

        // The chapter in view is full strength; the others step back.
        const chapters = root.querySelectorAll<HTMLElement>("[data-chapter]");
        chapters.forEach((chapter) => {
          chapter.dataset.active = "false";
          ScrollTrigger.create({
            trigger: chapter,
            start: "top 60%",
            end: "bottom 40%",
            onToggle: (self) => {
              chapter.dataset.active = self.isActive ? "true" : "false";
            },
          });
        });

        // Brass progress rule fills as the story scrolls past.
        const progress = root.querySelector<HTMLElement>("[data-progress]");
        if (progress) {
          gsap.fromTo(
            progress,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top 60%",
                end: "bottom 60%",
                scrub: true,
              },
            },
          );
        }
      }, root);
    }

    void update();
    desktop.addEventListener("change", update);
    return () => {
      disposed = true;
      desktop.removeEventListener("change", update);
      context?.revert();
    };
  }, [primary?.url, secondary?.url]);

  return (
    <section ref={scope} className="bg-ink py-20 md:py-28">
      <Container>
        <div className="grid grid-cols-12 gap-x-6 gap-y-14 md:gap-x-8">
          <div className="col-span-12 md:col-span-5">
            <div className="md:sticky md:top-28">
              <SectionHeading dark>
                From showroom to <em className="font-accent italic">installed wall</em>
              </SectionHeading>

              <div className="relative mt-10 hidden h-px w-full bg-[color:var(--bone-on-ink)]/15 md:block motion-reduce:hidden">
                <div
                  data-progress
                  aria-hidden="true"
                  className="absolute inset-0 origin-left scale-x-100 bg-brass"
                />
              </div>

              <ol className="mt-4">
                {CHAPTERS.map((chapter) => (
                  <li
                    key={chapter.label}
                    data-chapter
                    className="rule-on-dark border-t py-6 transition-opacity duration-500 data-[active=false]:opacity-50"
                  >
                    <p className="text-label text-brass">{chapter.label}</p>
                    <h3 className="mt-2 text-2xl font-medium tracking-tight text-[color:var(--bone-on-ink)]">
                      {chapter.title}
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-[1.6] text-[color:var(--bone-dim)]">
                      {chapter.body}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="col-span-12 flex flex-col gap-10 md:col-span-6 md:col-start-7">
            {images.map((image, i) =>
              image?.url ? (
                <div key={image.url} data-panel className={i % 2 === 1 ? "md:mt-24" : undefined}>
                  <div className="relative aspect-[4/5] overflow-hidden md:aspect-[3/4]">
                    <Image
                      src={image.url}
                      alt={image.alt}
                      fill
                      sizes="(min-width: 768px) 45vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              ) : null,
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
