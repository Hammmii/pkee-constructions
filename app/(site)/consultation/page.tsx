import type { Metadata } from "next";
import { ConsultationForm } from "@/components/consultation/ConsultationForm";
import { CONSULTATION_HOURS_DISPLAY, CONSULTATION_TYPE_LABELS } from "@/lib/consultation";
import { buildMetadata } from "@/lib/seo/metadata";
import { site } from "@/lib/site";
import { CONSULTATION_TYPES } from "@/lib/validators/consultation";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "Request a Consultation",
    description:
      "Request a phone, video, showroom, or site consultation with a PKEE materials specialist.",
    path: "/consultation",
  });
}

function todayLocal(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Resolves the ?type= prefill (from CTAs elsewhere on the site) and renders
 * the booking form. Earliest bookable date is computed server-side so the
 * native date input's `min` never hydrates differently on the client.
 */
export default async function ConsultationPage({ searchParams }: PageProps<"/consultation">) {
  const { type } = await searchParams;
  const requested = typeof type === "string" ? type : undefined;
  const preselectedType =
    requested && (CONSULTATION_TYPES as readonly string[]).includes(requested) ? requested : "";

  return (
    <div className="flex-1 bg-background">
      <div className="mx-auto w-full max-w-3xl px-6 py-20 md:px-10 md:py-28">
        <h1 className="font-serif text-4xl italic text-ink md:text-5xl">Request a consultation</h1>
        <p className="mt-4 max-w-xl text-foreground/60">
          Pick how you would like to meet, suggest a time, and tell us how to reach you. A PKEE
          materials specialist confirms the appointment with you before it is final.
        </p>
        <p className="mt-4 max-w-xl text-sm text-foreground/55">
          Not sure which to choose? Call{" "}
          <a href={site.phone.href} className="text-brass underline-offset-4 hover:underline">
            {site.phone.display}
          </a>{" "}
          or message us on WhatsApp and we will help you pick.
        </p>

        {preselectedType && (
          <p className="mt-6 inline-block border border-brass/50 px-4 py-2 text-[0.8125rem] uppercase tracking-[0.12em] text-ink">
            <span className="mr-2">Selected appointment type</span>
            <strong className="font-semibold">
              {CONSULTATION_TYPE_LABELS[preselectedType] ?? preselectedType}
            </strong>
          </p>
        )}

        <div className="mt-12">
          <ConsultationForm
            minDate={todayLocal()}
            preselectedType={preselectedType}
            turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null}
          />
        </div>

        <div className="mt-16 border-t pt-8 rule">
          <h2 className="text-label text-ink/55">Showroom hours</h2>
          <ul className="mt-4 space-y-1 text-foreground/80">
            {CONSULTATION_HOURS_DISPLAY.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mt-4 text-[0.8125rem] text-ink/50">
            360 Keewatin St, Winnipeg, MB. Showroom consultations are by appointment.
          </p>
        </div>
      </div>
    </div>
  );
}
