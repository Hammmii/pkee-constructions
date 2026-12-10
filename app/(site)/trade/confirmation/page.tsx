import type { Metadata } from "next";
import { Track } from "@/components/analytics/Track";
import { WhatsAppHandoff } from "@/components/lead/WhatsAppHandoff";
import { Button } from "@/components/ui/Button";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Application Received",
  robots: { index: false, follow: false },
};

const REFERENCE_PATTERN = /^DA-\d{4}-\d{4}$/;

// The public reference can be shared. Render it without reading private lead records.
export default async function TradeConfirmationPage({
  searchParams,
}: PageProps<"/trade/confirmation">) {
  const { ref } = await searchParams;
  const reference = typeof ref === "string" && REFERENCE_PATTERN.test(ref) ? ref : null;

  return (
    <div className="flex-1 bg-background">
      <Track event="dealer_application" properties={{ reference: reference ?? null }} />
      <div className="mx-auto w-full max-w-3xl px-6 py-20 md:px-10 md:py-28">
        <p className="text-label text-brass">Application received</p>
        <h1 className="mt-4 font-serif text-4xl italic text-ink md:text-5xl">Thank you.</h1>

        {reference ? (
          <>
            <p className="mt-6 text-foreground/60">Application reference</p>
            <p className="mt-2 inline-block border border-brass px-6 py-4 font-serif text-4xl tracking-wide text-brass">
              {reference}
            </p>
          </>
        ) : (
          <p className="mt-6 max-w-xl text-foreground/60">
            Contact our trade team if you need help finding your reference.
          </p>
        )}

        <WhatsAppHandoff
          formType="dealer application"
          reference={reference}
          firstName={null}
          summaryLines={[]}
        />

        <div className="mt-12 border-t pt-8 rule">
          <h2 className="text-label text-ink/55">What happens next</h2>
          <p className="mt-4 text-foreground/80">
            Our trade team will review your application and respond using the contact details you
            provided.
          </p>
        </div>

        <div className="mt-10 border-t pt-8 rule">
          <h2 className="text-label text-ink/55">Trade questions</h2>
          <p className="mt-4 text-foreground/80">
            Include your reference when you email{" "}
            <a
              href={`mailto:${site.email}`}
              className="text-brass underline-offset-4 hover:underline"
            >
              {site.email}
            </a>
            .
          </p>
        </div>

        <Button href="/products" className="mt-12">
          Keep browsing materials
        </Button>
      </div>
    </div>
  );
}
