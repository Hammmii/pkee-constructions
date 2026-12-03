import type { Metadata } from "next";
import { TrackClick } from "@/components/analytics/TrackClick";
import { Button } from "@/components/ui/Button";
import { buildMetadata } from "@/lib/seo/metadata";
import { site, whatsappLink } from "@/lib/site";

const warrantyHref = whatsappLink("Hi PKEE, I have a warranty question about my project.");

export const metadata: Metadata = buildMetadata({
  title: "Warranty Support",
  description: "Contact PKEE Constructions about a product or installation warranty.",
  path: "/warranty",
  index: false,
});

export default function WarrantyPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-6 pt-28 pb-20 md:px-10 md:pt-36 md:pb-28">
      <h1 className="font-serif text-4xl italic text-ink md:text-6xl">Warranty support</h1>
      <p className="mt-6 max-w-xl text-foreground/75">
        Contact us with your product name or project reference. If you have a concern, share when it
        started and include photos if available. We can help you find the warranty details for your
        product or installation.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button href="/contact">Contact the showroom</Button>
        <TrackClick event="whatsapp_click" source="warranty" href={warrantyHref}>
          <Button href={warrantyHref} target="_blank" rel="noopener noreferrer" variant="ghost">
            WhatsApp
          </Button>
        </TrackClick>
      </div>
      <address className="mt-8 text-sm text-foreground/70 not-italic">
        {site.address.street}, {site.address.city}, {site.address.province}
      </address>
    </section>
  );
}
