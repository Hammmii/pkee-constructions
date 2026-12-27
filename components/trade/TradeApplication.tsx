"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { type FieldPath, FormProvider, type Resolver, useForm } from "react-hook-form";
import { submitTradeApplication, type TradeActionState } from "@/actions/trade";
import { TurnstileWidget } from "@/components/quote/TurnstileWidget";
import { Button } from "@/components/ui/Button";
import { TRADE_STEPS } from "@/lib/trade";
import { type TradeFormInput, tradeApplicationSchema } from "@/lib/validators/trade";
import { HoneypotField } from "./HoneypotField";
import { StepBusinessDetails, StepBusinessProfile } from "./steps/StepBusiness";
import { StepDocumentsReview } from "./steps/StepDocumentsReview";

const STEP_TITLES = ["Business details", "Business profile", "Documents and review"];

/** Fields validated when leaving each step (index 2 = attachments + review). */
const STEP_FIELDS: FieldPath<TradeFormInput>[][] = [
  [
    "firstName",
    "lastName",
    "companyName",
    "companyAddress",
    "email",
    "phone",
    "city",
    "province",
    "postalCode",
  ],
  ["businessType", "yearsInBusiness", "annualTurnover", "otherBrandNames"],
  [],
];

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="min-w-[10rem]">
      {pending ? "Sending…" : "Submit application"}
    </Button>
  );
}

type TradeApplicationProps = {
  /** NEXT_PUBLIC_TURNSTILE_SITE_KEY — null = widget not rendered (dev mode). */
  turnstileSiteKey: string | null;
};

/**
 * Progressive-enhancement contract: this component always renders ONE
 * <form action={submitTradeApplication}> containing every step as a
 * <fieldset>. Before hydration (or with JS disabled) the whole thing is a
 * plain long form with a native submit — the server action parses the full
 * FormData. After mount, the same DOM becomes a stepped wizard: non-active
 * fieldsets are hidden, per-step zod validation gates "Continue", and state
 * survives back/forward.
 */
export function TradeApplication({ turnstileSiteKey }: TradeApplicationProps) {
  const [state, formAction] = useActionState<TradeActionState, FormData>(submitTradeApplication, {
    status: "idle",
  });
  const [step, setStep] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  const form = useForm<TradeFormInput>({
    resolver: zodResolver(tradeApplicationSchema) as unknown as Resolver<TradeFormInput>,
    mode: "onBlur",
    defaultValues: {
      firstName: "",
      lastName: "",
      companyName: "",
      companyAddress: "",
      email: "",
      phone: "",
      city: "",
      province: "",
      postalCode: "",
      gstNumber: "",
      businessType: "",
      yearsInBusiness: "",
      annualTurnover: "",
      otherBrands: false,
      otherBrandNames: "",
      moreInfo: "",
    },
  });

  // Surface server-side validation errors on the matching fields.
  useEffect(() => {
    if (state.status !== "error") return;
    for (const [path, message] of Object.entries(state.errors)) {
      form.setError(path as FieldPath<TradeFormInput>, { type: "server", message });
    }
  }, [state, form]);

  const goNext = async () => {
    if (step === TRADE_STEPS - 1 && attachmentError) return;
    const fields = STEP_FIELDS[step] ?? [];
    const valid = fields.length === 0 || (await form.trigger(fields));
    if (valid) setStep((current) => Math.min(current + 1, TRADE_STEPS - 1));
  };

  const goBack = () => setStep((current) => Math.max(current - 1, 0));

  const fieldsetHidden = (index: number) => (mounted ? index !== step : false);

  return (
    <FormProvider {...form}>
      <form action={formAction} noValidate className="relative">
        <div className={mounted ? undefined : "sr-only"}>
          <TradeProgress step={step} />
        </div>

        {state.status === "error" && state.formError && (
          <p
            role="alert"
            className="mt-6 border border-clay/40 px-4 py-3 text-[0.8125rem] text-clay"
          >
            {state.formError}
          </p>
        )}

        <fieldset hidden={fieldsetHidden(0)} className="mt-10">
          <legend className="sr-only">{STEP_TITLES[0]}</legend>
          {mounted && (
            <h3 className="mb-8 font-serif text-3xl italic text-ink">{STEP_TITLES[0]}</h3>
          )}
          <StepBusinessDetails />
        </fieldset>

        <fieldset hidden={fieldsetHidden(1)} className="mt-10">
          <legend className="sr-only">{STEP_TITLES[1]}</legend>
          {mounted && (
            <h3 className="mb-8 font-serif text-3xl italic text-ink">{STEP_TITLES[1]}</h3>
          )}
          <StepBusinessProfile />
        </fieldset>

        <fieldset hidden={fieldsetHidden(2)} className="mt-10">
          <legend className="sr-only">{STEP_TITLES[2]}</legend>
          {mounted && (
            <h3 className="mb-8 font-serif text-3xl italic text-ink">{STEP_TITLES[2]}</h3>
          )}
          <StepDocumentsReview onErrorChange={setAttachmentError} />
        </fieldset>

        <HoneypotField />
        {turnstileSiteKey ? (
          <div className="mt-10">
            <TurnstileWidget siteKey={turnstileSiteKey} action="trade" attempt={state} />
          </div>
        ) : null}

        <div className="mt-12 flex flex-wrap items-center gap-4">
          {!mounted ? (
            // No-JS path: one long form, one native submit.
            <Button type="submit" className="min-w-[10rem]">
              Submit application
            </Button>
          ) : step > 0 ? (
            <Button type="button" onClick={goBack} variant="ghost" className="min-w-[10rem]">
              Back
            </Button>
          ) : null}

          {mounted && step < TRADE_STEPS - 1 && (
            <Button type="button" onClick={goNext} className="min-w-[10rem]">
              Continue
            </Button>
          )}

          {mounted && step === TRADE_STEPS - 1 && <SubmitButton />}
        </div>
      </form>
    </FormProvider>
  );
}

/** Brass step counter + hairline progress rule (shared idiom with the quote wizard). */
function TradeProgress({ step }: { step: number }) {
  return (
    <div aria-live="polite">
      <p className="text-label text-brass-text">
        Step {step + 1} of {TRADE_STEPS}: {STEP_TITLES[step]}
      </p>
      <div className="mt-3 h-px w-full bg-ink/15">
        <div
          className="h-px origin-left bg-brass transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ transform: `scaleX(${(step + 1) / TRADE_STEPS})` }}
        />
      </div>
    </div>
  );
}
