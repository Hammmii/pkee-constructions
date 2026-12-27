import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type FieldShellProps = {
  id: string;
  label: string;
  error?: string;
  dark?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * Shared chrome for the field family: floating tiny uppercase label,
 * bottom-border-only input region, inline error text (never a toast).
 */
export function FieldShell({
  id,
  label,
  error,
  dark = false,
  className,
  children,
}: FieldShellProps) {
  const errorId = `${id}-error`;
  return (
    <div className={cn("group relative", className)}>
      <label
        htmlFor={id}
        className={cn(
          "text-label pointer-events-none absolute top-0 left-0 transition-colors duration-300",
          error
            ? dark
              ? "text-[color:var(--bone-on-ink)]"
              : "text-clay"
            : cn(
                dark ? "text-[color:var(--bone-dim)]" : "text-ink-soft",
                dark ? "group-focus-within:text-brass" : "group-focus-within:text-brass-text",
              ),
        )}
      >
        {label}
      </label>
      {children}
      {error && (
        <p
          id={errorId}
          role="alert"
          className={cn(
            "mt-2 text-[0.8125rem] leading-snug",
            dark ? "text-[color:var(--bone-on-ink)]" : "text-clay",
          )}
        >
          {error}
        </p>
      )}
    </div>
  );
}

export const fieldInputClasses = (dark: boolean, hasError: boolean) =>
  cn(
    "w-full border-0 border-b bg-transparent pt-7 pb-3 text-base outline-none transition-colors duration-300",
    dark ? "focus:border-b-[1.5px] focus:border-bone" : "focus:border-b-[1.5px] focus:border-ink",
    hasError
      ? "border-b-clay"
      : dark
        ? "border-b-[color:var(--bone-dim)] text-[color:var(--bone-on-ink)]"
        : "border-b-ink/50 text-ink",
  );
