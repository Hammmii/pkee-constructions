import type { Metadata } from "next";
import Link from "next/link";
import { Track } from "@/components/analytics/Track";
import { WhatsAppHandoff } from "@/components/lead/WhatsAppHandoff";
import { getPayloadCached } from "@/lib/payload";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Application Received",
  robots: { index: false, follow: false },
};

const REFERENCE_PATTERN = /^DA-\d{4}-\d{4}$/;

/**
 * Post-submit landing. The reference is looked up server-side so the view
 * survives a refresh, but only the reference and the applicant's first name
 * are displayed on the page.
 */
export default async function TradeConfirmationPage({
  searchParams,
}: PageProps<"/trade/confirmation">) {
  const { ref } = await searchParams;
  const reference = typeof ref === "string" && REFERENCE_PATTERN.test(ref) ? ref : null;

  let firstName: string | null = null;
  let summaryLines: string[] = [];
  if (reference) {
    const payload = await getPayloadCached();
    const { docs } = await payload.find({
      collection: "dealer-applications",
      where: { reference: { equals: reference } },
      limit: 1,
      depth: 0,
    });
    const application = docs[0];
    if (application) {
      firstName = application.firstName.trim() || null;
      summaryLines = [
        ...(firstName ? [`Name: ${firstName}`] : []),
        `Company: ${application.companyName}`,
        ...(application.city ? [`City: ${application.city}`] : []),
      ];
    }
  }

  return (
    <div className="flex-1 bg-background">
      <Track event="dealer_application" properties={{ reference: reference ?? null }} />
      <div className="mx-auto w-full max-w-3xl px-6 py-20 md:px-10 md:py-28">
        <p className="text-label text-brass">Application received</p>
        <h1 className="mt-4 font-serif text-4xl italic text-ink md:text-5xl">
          {firstName ? `Thank you, ${firstName}.` : "Thank you."}
        </h1>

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
          firstName={firstName}
          summaryLines={summaryLines}
        />

        <div className="mt-12 border-t pt-8 rule">
          <h2 className="text-label text-ink/55">What happens next</h2>
          <p className="mt-4 text-foreground/80">
            Our trade team will review your application and respond within 2 business days.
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

        <Link
          href="/products"
          className="mt-12 inline-flex h-14 items-center rounded-[2px] bg-ink px-8 text-[0.8125rem] font-medium uppercase tracking-[0.12em] text-bone transition-colors hover:bg-charcoal"
        >
          Keep browsing materials
        </Link>
      </div>
    </div>
  );
}
