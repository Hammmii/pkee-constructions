import type { Metadata } from "next";
import { Track } from "@/components/analytics/Track";
import { WhatsAppHandoff } from "@/components/lead/WhatsAppHandoff";
import { Button } from "@/components/ui/Button";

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
        <p className="text-label text-brass">Request received</p>
        <h1 className="mt-4 font-serif text-4xl italic text-ink md:text-5xl">Thank you.</h1>

        {reference ? (
          <>
            <p className="mt-6 text-foreground/60">Your reference number:</p>
            <p className="mt-2 inline-block border border-brass px-6 py-4 font-serif text-4xl tracking-wide text-brass">
              {reference}
            </p>
          </>
        ) : (
          <p className="mt-6 max-w-xl text-foreground/60">
            You can also share your project details with us on WhatsApp.
          </p>
        )}

        <div className="mt-12 border-t pt-8 rule">
          <h2 className="text-label text-ink/55">What happens next</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-foreground/80">
            <li>A specialist reviews your project details and attachments.</li>
            <li>We contact you to discuss materials and prepare your quote.</li>
          </ol>
        </div>

        <WhatsAppHandoff
          formType="quote"
          reference={reference}
          firstName={null}
          summaryLines={[]}
        />

        <div className="mt-10 border-t pt-8 rule">
          <h2 className="text-label text-ink/55">Questions about your request?</h2>
          <p className="mt-4 text-foreground/80">
            Visit our showroom at 360 Keewatin St in Winnipeg or email{" "}
            <a
              href="mailto:info@pkeeconstructions.ca"
              className="text-brass underline-offset-4 hover:underline"
            >
              info@pkeeconstructions.ca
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
