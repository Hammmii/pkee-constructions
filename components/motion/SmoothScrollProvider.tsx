"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

type SmoothScrollProviderProps = {
  children: ReactNode;
};

/**
 * Single source of smooth scrolling for the site. Lenis owns the wheel;
 * GSAP's ticker drives Lenis's raf so ScrollTrigger stays in lockstep
 * (the canonical GSAP↔Lenis sync, registered here and nowhere else).
 *
 * `autoRaf` stays off because the canonical sync feeds `lenis.raf` from
 * `gsap.ticker` — enabling both would double-step every frame.
 *
 * GSAP is imported dynamically inside the effect, not at module top level,
 * so it is fetched only where desktop wheel smoothing is enabled.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const wheel = window.matchMedia(
      "(min-width: 48rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const update = () => setEnabled(wheel.matches);
    update();
    wheel.addEventListener("change", update);
    return () => wheel.removeEventListener("change", update);
  }, []);
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        anchors: enabled,
        autoRaf: false,
        smoothWheel: enabled,
        stopInertiaOnNavigate: true,
      }}
    >
      <GsapLenisSync enabled={enabled}>{children}</GsapLenisSync>
    </ReactLenis>
  );
}

function GsapLenisSync({ children, enabled }: SmoothScrollProviderProps & { enabled: boolean }) {
  const lenis = useLenis();
  const pathname = usePathname();

  useEffect(() => {
    if (!enabled || !lenis) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    void import("@/lib/gsap").then(({ gsap, initGsap, ScrollTrigger }) => {
      if (cancelled) return;
      initGsap();

      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      cleanup = () => {
        lenis.off("scroll", ScrollTrigger.update);
        gsap.ticker.remove(raf);
      };
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [enabled, lenis]);

  // App Router client navigations don't reset scroll natively under Lenis.
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-running on every pathname change is the intent
  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true, force: true });
  }, [lenis, pathname]);

  return children;
}
