import type { Metadata } from "next";
import { Track } from "@/components/analytics/Track";
import { WhatsAppHandoff } from "@/components/lead/WhatsAppHandoff";
import { Button } from "@/components/ui/Button";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Quote Request Received",
  robots: { index: false, follow: false },
};

const REFERENCE_PATTERN = /^PK-\d{4}-\d{4}$/;

// The public reference can be shared. Render it without reading private lead records.
export default async function QuoteConfirmationPage({
  searchParams,
}: PageProps<"/quote/confirmation">) {
  const { ref } = await searchParams;
  const reference = typeof ref === "string" && REFERENCE_PATTERN.test(ref) ? ref : null;

  return (
    <div className="flex-1 bg-background">
      <Track event="quote_complete" properties={{ reference: reference ?? null }} />
      <div className="mx-auto w-full max-w-3xl px-6 py-20 md:px-10 md:py-28">
        <p className="text-label text-brass-text">Request received</p>
        <h1 className="mt-4 font-serif text-4xl italic text-ink md:text-5xl">Thank you.</h1>

        {reference ? (
          <>
            <p className="mt-6 text-foreground/60">Your reference number:</p>
            <p className="mt-2 inline-block border border-brass px-6 py-4 font-serif text-4xl tracking-wide text-brass-text">
              {reference}
            </p>
          </>
        ) : (
          <p className="mt-6 max-w-xl text-foreground/60">
            You can also share your project details with us on WhatsApp.
          </p>
        )}

        <div className="mt-12 border-t pt-8 rule">
          <h2 className="text-label text-ink-soft">What happens next</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-foreground/80">
            <li>A specialist reviews your project details and any photos or plans you attached.</li>
            <li>
              We contact you by the method you chose to discuss materials and prepare your quote.
            </li>
          </ol>
          {reference ? (
            <p className="mt-6 text-sm text-foreground/60">
              Keep your reference number. You can quote it when you call or write to us about this
              request.
            </p>
          ) : null}
        </div>

        <WhatsAppHandoff formType="quote" reference={reference} />

        <div className="mt-10 border-t pt-8 rule">
          <h2 className="text-label text-ink-soft">Questions about your request?</h2>
          <p className="mt-4 text-foreground/80">
            Call{" "}
            <a
              href={site.phone.href}
              className="text-brass-text underline-offset-4 hover:underline"
            >
              {site.phone.display}
            </a>
            , visit our showroom at {site.address.street} in {site.address.city}, or email{" "}
            <a
              href={`mailto:${site.email}`}
              className="text-brass-text underline-offset-4 hover:underline"
            >
              {site.email}
            </a>{" "}
            and mention your reference number.
          </p>
        </div>

        <Button href="/products" className="mt-12">
          Keep browsing materials
        </Button>
      </div>
    </div>
  );
}
