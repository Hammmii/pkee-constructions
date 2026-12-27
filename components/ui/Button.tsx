import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = {
  children: ReactNode;
  /** Route, same-page fragment, or external destination. */
  href?: string;
  target?: "_blank";
  rel?: string;
  formAction?: string;
  type?: "button" | "submit";
  onClick?: MouseEventHandler<HTMLButtonElement>;
  variant?: "solid" | "ghost";
  /** For ink sections: inverts text/fill colors. */
  dark?: boolean;
  className?: string;
  disabled?: boolean;
  "aria-label"?: string;
};

const base =
  "group relative inline-flex min-h-14 select-none items-center justify-center overflow-hidden rounded-action px-6 py-2 " +
  "text-center text-[0.9375rem] font-semibold tracking-[0.01em] motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.97]";

const fill =
  "pointer-events-none absolute inset-0 origin-bottom scale-y-0 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out-expo group-hover:scale-y-100";

/**
 * Solid and outlined actions share the pill token. Hover and press
 * feedback use CSS so links and submit buttons work before hydration.
 */
export function Button({
  children,
  href,
  target,
  rel,
  formAction,
  type = "button",
  onClick,
  variant = "solid",
  dark = false,
  className,
  disabled,
  ...aria
}: ButtonProps) {
  const content = (
    <>
      <span aria-hidden data-fill className={fill} />
      <span className="relative z-10 inline-flex items-center gap-3">{children}</span>
    </>
  );

  const classes = cn(
    base,
    variant === "solid" &&
      (dark
        ? "bg-bone text-ink [&>span[data-fill]]:bg-ink/10"
        : "bg-ink text-bone [&>span[data-fill]]:bg-bone/15"),
    variant === "ghost" &&
      (dark
        ? "border border-bone/55 text-bone [&>span[data-fill]]:bg-bone/15"
        : "border border-ink/55 text-ink [&>span[data-fill]]:bg-ink/10"),
    disabled && "pointer-events-none opacity-50",
    className,
  );

  if (href && (target || href.startsWith("#"))) {
    return (
      <a href={href} target={target} rel={rel} className={classes} {...aria}>
        {content}
      </a>
    );
  }

  if (href) {
    return (
      <Link href={href} className={classes} {...aria}>
        {content}
      </Link>
    );
  }

  return (
    <button
      className={classes}
      type={type}
      onClick={onClick}
      disabled={disabled}
      formAction={formAction}
      {...aria}
    >
      {content}
    </button>
  );
}
