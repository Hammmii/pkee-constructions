"use server";

import { redirect } from "next/navigation";
import { contactSubjectLabel } from "@/lib/contact";
import { getPayloadCached } from "@/lib/payload";
import { verifyTurnstile } from "@/lib/turnstile";
import { contactMessageSchema } from "@/lib/validators/contact";

export type ContactActionState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; errors: Record<string, string>; formError?: string };

const FORM_ERROR = "Something went wrong sending your message. Please try again.";

function getString(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  return typeof value === "string" && value.trim() !== "" ? value : undefined;
}

/** Raw FormData → schema input shape (everything arrives as a string). */
function parseFormData(formData: FormData) {
  return {
    name: getString(formData, "name"),
    email: getString(formData, "email"),
    phone: getString(formData, "phone"),
    subject: getString(formData, "subject"),
    message: getString(formData, "message"),
    website: getString(formData, "website"), // honeypot — must stay empty
  };
}

/**
 * The /contact pipeline. Order of operations: honeypot → Turnstile → zod
 * re-validation → ContactMessages doc (status "new") → redirect. Success
 * redirects to /contact?sent=1 — the page renders the confirmation state
 * from the query string, so nothing about the message is exposed publicly.
 * Leads are handed off via the success panel's WhatsApp deep link; there is
 * no email step.
 */
export async function submitContactMessage(
  _prevState: ContactActionState,
  formData: FormData,
): Promise<ContactActionState> {
  // 1. Honeypot — pretend success so bots get no signal, but store nothing.
  if (getString(formData, "website")) {
    redirect("/contact?sent=1");
  } // 2. Turnstile (env-gated).
  if (!(await verifyTurnstile(getString(formData, "cf-turnstile-response")))) {
    return {
      status: "error",
      errors: {},
      formError: "Spam check failed. Please reload the page and try again.",
    };
  }

  // 3. Re-validate everything with the shared schema — never trust the client.
  const parsed = contactMessageSchema.safeParse(parseFormData(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const path = issue.path.join(".");
      if (!(path in errors)) errors[path] = issue.message;
    }
    return { status: "error", errors, formError: "Please review the highlighted fields." };
  }
  const data = parsed.data;

  // 4. Create the message — persistence is the whole pipeline.
  const payload = await getPayloadCached();
  try {
    await payload.create({
      collection: "contact-messages",
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        subject: contactSubjectLabel(data.subject),
        message: data.message,
        status: "new" as const,
      },
    });
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole: lead persistence failure must be loud.
    console.error("[contact] failed to create contact message:", error);
    return { status: "error", errors: {}, formError: FORM_ERROR };
  }

  // 5. Success panel carries the first name so the WhatsApp handoff message
  //    can greet the sender; nothing else is exposed in the URL.
  const firstName = data.name.trim().split(/\s+/)[0] ?? "";
  redirect(`/contact?sent=1&name=${encodeURIComponent(firstName)}`);
}
