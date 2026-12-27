import { Container } from "@/components/ui/Container";

const PILLARS = [
  {
    title: "Shop",
    description:
      "Choose decorative panels, sheets, and stone surfaces in our Winnipeg showroom, then buy or request a quote.",
  },
  {
    title: "Fabricate",
    description: "Custom sizes, shapes, and feature walls cut to the measurements of your space.",
  },
  {
    title: "Install",
    description: "Professional installation by our own team.",
  },
] as const;

/**
 * "What PKEE is" in three plain verbs: supplier, fabricator, installer. The
 * PVC callout names the signature category and its real product traits (the
 * seeded product summary), so visitors see the differentiator before browsing.
 */
export function WhatWeDo() {
  return (
    <section className="border-t rule bg-bone py-20 md:py-28" aria-labelledby="what-we-do-heading">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
          <div>
            <p className="text-label flex items-center gap-3 text-ink/75">
              <span aria-hidden className="h-px w-6 bg-brass" />
              What we do
            </p>
            <h2
              id="what-we-do-heading"
              className="mt-5 text-4xl leading-[1] font-medium tracking-tight md:text-5xl"
            >
              One team, from <em className="font-accent">material</em> to finished wall.
            </h2>
          </div>

          <div>
            <ol className="grid gap-px overflow-hidden rounded-media bg-ink/10 md:grid-cols-3">
              {PILLARS.map((pillar, i) => (
                <li key={pillar.title} className="bg-bone p-6 md:p-8">
                  <span aria-hidden className="font-accent text-sm italic text-brass-text">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-6 text-2xl font-medium tracking-tight">{pillar.title}</h3>
                  <p className="mt-3 text-sm leading-[1.6] text-ink/75">{pillar.description}</p>
                </li>
              ))}
            </ol>

            <div className="mt-6 rounded-media bg-ink p-6 text-[color:var(--bone-on-ink)] md:p-8">
              <p className="text-label text-brass">Our specialty</p>
              <p className="mt-3 text-xl leading-snug font-medium tracking-tight md:text-2xl">
                PVC wall panels are waterproof, interlocking panels with realistic marble and stone
                finishes.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
