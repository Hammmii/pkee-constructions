"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import type { TurnstileAction } from "@/lib/turnstile";

type TurnstileWidgetProps = {
  siteKey: string;
  action: TurnstileAction;
  attempt: { status: "idle" | "error" | "success" };
};

type TurnstileInstance = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: TurnstileAction;
      "response-field": false;
      "error-callback": () => void;
      callback: (token: string) => void;
      "expired-callback"?: () => void;
    },
  ) => string;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileInstance;
  }
}

const SCRIPT_ID = "cf-turnstile-api";
const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/** Cloudflare Turnstile needs JavaScript to add a verification token to the form. */
export function TurnstileWidget({ siteKey, action, attempt }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let widgetId: string | null = null;
    const input = inputRef.current;
    if (!input || attempt.status === "success") return;
    input.value = "";
    setFailed(false);

    const renderWidget = () => {
      if (!containerRef.current || !window.turnstile) return;
      widgetId = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        action,
        "response-field": false,
        callback: (token: string) => {
          input.value = token;
          setFailed(false);
        },
        "error-callback": () => {
          input.value = "";
          setFailed(true);
        },
        "expired-callback": () => {
          input.value = "";
        },
      });
    };

    const script = document.querySelector<HTMLScriptElement>(`#${SCRIPT_ID}`);
    const pendingScript = window.turnstile ? null : (script ?? document.createElement("script"));
    const handleScriptError = () => {
      setFailed(true);
      pendingScript?.remove();
    };
    if (window.turnstile) {
      renderWidget();
    } else if (pendingScript) {
      pendingScript.addEventListener("load", renderWidget);
      pendingScript.addEventListener("error", handleScriptError);
      if (!script) {
        pendingScript.id = SCRIPT_ID;
        pendingScript.src = SCRIPT_SRC;
        pendingScript.async = true;
        document.head.appendChild(pendingScript);
      }
    }

    return () => {
      pendingScript?.removeEventListener("load", renderWidget);
      pendingScript?.removeEventListener("error", handleScriptError);
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
  }, [action, attempt, siteKey]);

  return (
    <div>
      <div ref={containerRef} />
      <input ref={inputRef} type="hidden" name="cf-turnstile-response" />
      {failed && (
        <p role="status" className="mt-4 text-sm">
          Verification is unavailable. Call the showroom at{" "}
          <a href={site.phone.href} className="underline underline-offset-4">
            {site.phone.display}
          </a>
          .
        </p>
      )}
      <noscript>
        <p className="mt-4 text-sm">
          This form requires JavaScript for verification. Call the showroom at{" "}
          <a href={site.phone.href} className="underline underline-offset-4">
            {site.phone.display}
          </a>
          .
        </p>
      </noscript>
    </div>
  );
}
