import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ChipProps = {
  children: ReactNode;
  /** Strong contrast marks the active or selected state. */
  active?: boolean;
  dark?: boolean;
  className?: string;
};

/**
 * Application / filter chip. Presentational by design — pair with your
 * own button wrapper (or filter state) for interactivity; active state
 * uses a stronger border and text weight.
 */
export function Chip({ children, active = false, dark = false, className }: ChipProps) {
  return (
    <span
      data-active={active || undefined}
      className={cn(
        "inline-flex min-h-9 items-center rounded-action border px-4 text-[0.8125rem] tracking-[0.08em] uppercase",
        dark
          ? "border-[color:var(--line-on-dark)] text-[color:var(--bone-on-ink)]"
          : "border-stone text-ink/70",
        active &&
          (dark ? "border-bone text-bone font-semibold" : "border-ink text-ink font-semibold"),
        className,
      )}
    >
      {children}
    </span>
  );
}
