import type { Metadata } from "next";
import Link from "next/link";
import { Track } from "@/components/analytics/Track";
import { WhatsAppHandoff } from "@/components/lead/WhatsAppHandoff";

export const metadata: Metadata = {
  title: "Consultation Request Received",
  robots: { index: false, follow: false },
};

const REFERENCE_PATTERN = /^CT-\d{4}-\d{4}$/;

export default async function ConsultationConfirmationPage({
  searchParams,
}: PageProps<"/consultation/confirmation">) {
  const { ref } = await searchParams;
  const reference = typeof ref === "string" && REFERENCE_PATTERN.test(ref) ? ref : null;

  return (
    <div className="flex-1 bg-background">
      <Track event="consultation_booking" properties={{ reference: reference ?? null }} />
      <div className="mx-auto w-full max-w-3xl px-6 py-20 md:px-10 md:py-28">
        <p className="text-label text-brass">Request received</p>
        <h1 className="mt-4 font-serif text-4xl italic text-ink md:text-5xl">Thank you.</h1>

        {reference ? (
          <>
            <p className="mt-6 text-foreground/60">Your consultation reference:</p>
            <p className="mt-2 inline-block border border-brass px-6 py-4 font-serif text-4xl tracking-wide text-brass">
              {reference}
            </p>
          </>
        ) : (
          <p className="mt-6 max-w-xl text-foreground/60">
            You can also share your appointment preferences with us on WhatsApp.
          </p>
        )}

        <WhatsAppHandoff formType="consultation" reference={reference} />

        <div className="mt-12 border-t pt-8 rule">
          <h2 className="text-label text-ink/55">What happens next</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-foreground/80">
            <li>Our team reviews your requested time.</li>
            <li>We contact you to confirm the appointment and share the details.</li>
          </ol>
        </div>

        <div className="mt-10 border-t pt-8 rule">
          <h2 className="text-label text-ink/55">Explore materials</h2>
          <p className="mt-4 text-foreground/80">
            Visit our showroom at 360 Keewatin St in Winnipeg or{" "}
            <Link href="/samples" className="text-brass underline-offset-4 hover:underline">
              request samples
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
