import { TrackClick } from "@/components/analytics/TrackClick";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Magnetic } from "@/components/ui/Magnetic";
import { site, whatsappLink } from "@/lib/site";
import { genericInquiryMessage } from "@/lib/whatsapp";

/**
 * Closing beat before the layout footer: oversized type with the serif
 * italic accent, and a magnetic solid CTA into the quote flow. Magnetic is
 * self-gating (coarse pointers and reduced motion pass children through).
 */
export function FinalCta() {
  return (
    <section className="editorial-grain relative bg-charcoal py-24 md:py-36">
      <Container className="flex flex-col items-center text-center">
        <Reveal
          as="h2"
          className="text-[clamp(2.75rem,9vw,8rem)] leading-[0.95] font-medium tracking-tight text-[color:var(--bone-on-ink)]"
        >
          <span>
            Have a <em className="font-accent italic">project</em>
          </span>
          <span>in mind?</span>
        </Reveal>
        <p className="mt-8 max-w-md text-sm leading-[1.6] text-[color:var(--bone-dim)]">
          Tell us about your space, the finishes you like, and how we can help.
        </p>
        <Magnetic className="mt-12">
          <Button href="/quote" variant="solid" dark>
            Request a quote
          </Button>
        </Magnetic>
        <p className="mt-6 text-sm text-[color:var(--bone-dim)]">
          Prefer chat?{" "}
          <TrackClick
            event="whatsapp_click"
            source="final-cta"
            href={whatsappLink(genericInquiryMessage())}
          >
            <a
              href={whatsappLink(genericInquiryMessage())}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Chat with ${site.name} on WhatsApp at ${site.whatsapp.display}`}
              className="text-brass underline-offset-4 hover:underline"
            >
              Message us on WhatsApp
            </a>
          </TrackClick>
        </p>
        <p className="text-label mt-16 text-[color:var(--bone-dim)]">
          {site.address.street}, {site.address.city}, {site.address.province}
        </p>
      </Container>
    </section>
  );
}
