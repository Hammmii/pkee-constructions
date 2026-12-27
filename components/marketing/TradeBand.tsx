import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

/**
 * Designers & contractors band — a secondary path for professionals who
 * bring client projects to PKEE. Wired to the trade page.
 */
export function TradeBand() {
  return (
    <section className="bg-ink py-20 md:py-24">
      <Container>
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <Reveal
            as="h2"
            className="max-w-2xl text-3xl leading-[0.95] font-medium tracking-tight text-[color:var(--bone-on-ink)] md:text-5xl"
          >
            <span>
              For <em className="font-accent italic">designers &amp; contractors</em>
            </span>
          </Reveal>
          <div className="max-w-sm">
            <p className="text-sm leading-[1.6] text-[color:var(--bone-dim)]">
              Bringing a client project to PKEE? Get samples, quotes, and installation planning for
              your job.
            </p>
            <Button href="/trade" variant="ghost" dark className="mt-8">
              Start a project request
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
