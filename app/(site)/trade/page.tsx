import type { Metadata } from "next";
import { TrackClick } from "@/components/analytics/TrackClick";
import { TradeApplication } from "@/components/trade/TradeApplication";
import { Button } from "@/components/ui/Button";
import { SpecRow } from "@/components/ui/SpecRow";
import { buildMetadata } from "@/lib/seo/metadata";
import { site, whatsappLink } from "@/lib/site";
import { tradeInquiryMessage } from "@/lib/whatsapp";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "Designers & Contractors",
    description:
      "Bringing a client project to PKEE? Send a project request for samples, quotes, and installation planning.",
    path: "/trade",
  });
}

const PROJECT_SUPPORT: Array<[string, string]> = [
  ["Materials", "PVC wall panels, decor sheets, faux stone, and louver panels."],
  ["Samples", "Request samples to review with your client."],
  ["Quotes", "A detailed quote for each project, with no obligation."],
  ["Showroom", "Visit 360 Keewatin St to see full-size displays with your client."],
  ["Installation", "Professional installation by our own team."],
];

export default function TradePage() {
  return (
    <div className="flex-1 bg-background">
      {/* Hero + value proposition */}
      <section className="mx-auto w-full max-w-5xl px-6 pt-20 pb-16 md:px-10 md:pt-28">
        <h1 className="mt-4 max-w-3xl font-serif text-4xl italic text-ink md:text-6xl">
          Designers &amp; contractors
        </h1>
        <p className="mt-6 max-w-2xl text-foreground/60">
          For designers, architects, builders, and contractors bringing a client project to PKEE.
          PKEE is a showroom where people buy decorative materials and get them installed, and this
          page is for professionals doing that on behalf of a client.
        </p>
        <p className="mt-4 max-w-2xl text-foreground/60">
          Send your project request below in three short steps. Our team reviews it and contacts you
          about the next steps.
        </p>
        <p className="mt-4 text-sm text-foreground/55">
          <TrackClick
            event="whatsapp_click"
            source="trade"
            href={whatsappLink(tradeInquiryMessage())}
          >
            <a
              href={whatsappLink(tradeInquiryMessage())}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Chat with ${site.name} on WhatsApp at ${site.whatsapp.display}`}
              className="text-brass-text underline-offset-4 hover:underline"
            >
              Chat with us on WhatsApp
            </a>
          </TrackClick>
        </p>
      </section>

      {/* Dealer program benefits */}
      <section className="mx-auto w-full max-w-5xl px-6 pb-20 md:px-10">
        <h2 className="text-label text-ink-soft">How we support your project</h2>
        <dl className="mt-4">
          {PROJECT_SUPPORT.map(([label, value]) => (
            <SpecRow key={label} label={label} value={value} />
          ))}
        </dl>
      </section>

      {/* Application wizard */}
      <section className="border-t rule">
        <div className="mx-auto w-full max-w-3xl px-6 py-20 md:px-10 md:py-28">
          <h2 className="font-serif text-4xl italic text-ink md:text-5xl">Project request</h2>

          <div className="mt-12">
            <TradeApplication
              turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null}
            />
          </div>
        </div>
      </section>

      {/* Reassurance */}
      <section className="border-t rule">
        <div className="mx-auto w-full max-w-3xl px-6 py-16 md:px-10">
          <h2 className="text-label text-ink-soft">Trade questions</h2>
          <p className="mt-4 text-foreground/80">
            Visit the showroom at {site.address.street} in {site.address.city} or email{" "}
            <a
              href={`mailto:${site.email}`}
              className="text-brass-text underline-offset-4 hover:underline"
            >
              {site.email}
            </a>
            .
          </p>
          <Button href="/products" className="mt-10">
            Browse the catalog
          </Button>
        </div>
      </section>
    </div>
  );
}
