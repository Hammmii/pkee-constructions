import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { pvcWallPanels } from "@/lib/site";

const STEPS = [
  {
    title: "Browse materials",
    description: "Start with PVC wall panels, or explore decor sheets, stone, and louver panels.",
    links: [{ label: "Browse all products", href: "/products" }],
    primary: { label: "See PVC wall panels", href: pvcWallPanels.href },
  },
  {
    title: "Feel it in person",
    description:
      "Order a sample to see the finish in your own light, or book a design consultation.",
    links: [
      { label: "Order samples", href: "/samples" },
      { label: "Book a consultation", href: "/consultation" },
    ],
    primary: null,
  },
  {
    title: "Get a quote",
    description: "Tell us about your space and we will prepare a quote for your project.",
    links: [{ label: "Request a quote", href: "/quote" }],
    primary: null,
  },
] as const;

/**
 * Three-step "start here" path: browse, sample or consult, then quote. Plain
 * server markup; every step is a real link so it works without JavaScript.
 */
export function StartHere() {
  return (
    <section className="bg-stone/40 py-20 md:py-28" aria-labelledby="start-here-heading">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2
            id="start-here-heading"
            className="text-4xl leading-[1] font-medium tracking-tight md:text-5xl"
          >
            Not sure where to start? <em className="font-accent">Three steps.</em>
          </h2>
        </div>
        <ol className="mt-12 grid gap-4 md:grid-cols-3 md:gap-6">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="flex flex-col rounded-media border rule bg-bone p-6 md:p-8"
            >
              <span aria-hidden className="font-accent text-sm italic text-brass-text">
                Step {i + 1}
              </span>
              <h3 className="mt-4 text-2xl font-medium tracking-tight">{step.title}</h3>
              <p className="mt-3 text-sm leading-[1.6] text-ink/75">{step.description}</p>
              <div className="mt-auto flex flex-col items-start gap-1 pt-8">
                {step.primary ? (
                  <Link
                    href={step.primary.href}
                    className="text-label inline-flex min-h-11 items-center text-ink underline underline-offset-4 hover:text-brass-text"
                  >
                    {step.primary.label} →
                  </Link>
                ) : null}
                {step.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-label inline-flex min-h-11 items-center text-ink/75 underline underline-offset-4 hover:text-brass-text"
                  >
                    {link.label} →
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
