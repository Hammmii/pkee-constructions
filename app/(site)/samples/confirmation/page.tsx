import type { Metadata } from "next";
import Link from "next/link";
import { Track } from "@/components/analytics/Track";
import { WhatsAppHandoff } from "@/components/lead/WhatsAppHandoff";

export const metadata: Metadata = {
  title: "Sample Request Received",
  robots: { index: false, follow: false },
};

const REFERENCE_PATTERN = /^SR-\d{4}-\d{4}$/;

export default async function SamplesConfirmationPage({
  searchParams,
}: PageProps<"/samples/confirmation">) {
  const { ref } = await searchParams;
  const reference = typeof ref === "string" && REFERENCE_PATTERN.test(ref) ? ref : null;

  return (
    <div className="flex-1 bg-background">
      <Track event="sample_request" properties={{ reference: reference ?? null }} />
      <div className="mx-auto w-full max-w-3xl px-6 py-20 md:px-10 md:py-28">
        <p className="text-label text-brass-text">Request received</p>
        <h1 className="mt-4 font-serif text-4xl italic text-ink md:text-5xl">Thank you.</h1>

        {reference ? (
          <>
            <p className="mt-6 text-foreground/60">Your sample request reference:</p>
            <p className="mt-2 inline-block border border-brass px-6 py-4 font-serif text-4xl tracking-wide text-brass-text">
              {reference}
            </p>
          </>
        ) : (
          <p className="mt-6 max-w-xl text-foreground/60">
            You can also contact us on WhatsApp about your samples.
          </p>
        )}

        <WhatsAppHandoff formType="sample request" reference={reference} />

        <div className="mt-12 border-t pt-8 rule">
          <h2 className="text-label text-ink-soft">What happens next</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-foreground/80">
            <li>Our team checks the availability of your chosen samples.</li>
            <li>We contact you about pickup or delivery and any charges.</li>
          </ol>
        </div>

        <div className="mt-10 border-t pt-8 rule">
          <h2 className="text-label text-ink-soft">Planning a project?</h2>
          <p className="mt-4 text-foreground/80">
            <Link href="/quote" className="text-brass-text underline-offset-4 hover:underline">
              Request a quote
            </Link>{" "}
            or{" "}
            <Link
              href="/consultation"
              className="text-brass-text underline-offset-4 hover:underline"
            >
              book a consultation
            </Link>{" "}
            with a specialist.
          </p>
        </div>
      </div>
    </div>
  );
}
