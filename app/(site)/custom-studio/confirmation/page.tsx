import type { Metadata } from "next";
import { WhatsAppHandoff } from "@/components/lead/WhatsAppHandoff";
import { Button } from "@/components/ui/Button";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Request Received",
  robots: { index: false, follow: false },
};

export default function CustomStudioConfirmationPage() {
  return (
    <div className="flex-1 bg-background">
      <div className="mx-auto w-full max-w-3xl px-6 py-20 md:px-10 md:py-28">
        <p className="text-label text-brass-text">Request received</p>
        <h1 className="mt-4 font-serif text-4xl italic text-ink md:text-5xl">Thank you.</h1>

        <p className="mt-6 max-w-xl text-foreground/60">Our Custom Studio team has your request.</p>

        <WhatsAppHandoff formType="Custom Studio" reference={null} />

        <div className="mt-12 border-t pt-8 rule">
          <h2 className="text-label text-ink-soft">What happens next</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-foreground/80">
            <li>We review your brief and any reference files.</li>
            <li>We contact you to discuss your design and prepare a quote.</li>
          </ol>
        </div>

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
            and mention the Custom Studio.
          </p>
        </div>

        <Button href="/custom-studio" className="mt-12">
          Back to the Custom Studio
        </Button>
      </div>
    </div>
  );
}
