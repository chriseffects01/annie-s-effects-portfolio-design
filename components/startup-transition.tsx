"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { PageLoading } from "@/components/page-loading";
import { useTheme } from "@/components/theme-provider";

const loadingDurationMs = 1500;
const fadeDurationMs = 300;
const fadeStartMs = loadingDurationMs - fadeDurationMs;

type StartupTransitionProps = {
  children: ReactNode;
};

export function StartupTransition({ children }: StartupTransitionProps) {
  const { isInitialized } = useTheme();
  const [isFading, setIsFading] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!isInitialized) return;

    const fadeTimer = window.setTimeout(
      () => setIsFading(true),
      fadeStartMs,
    );
    const removeTimer = window.setTimeout(
      () => setIsVisible(false),
      loadingDurationMs,
    );

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, [isInitialized]);

  return (
    <>
      {isVisible && (
        <div
          aria-hidden={isFading}
          className={`startup-loading-overlay transition-opacity duration-300 motion-reduce:transition-none ${
            isFading ? "opacity-0" : "opacity-100"
          }`}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 200,
            backgroundColor: "inherit",
          }}
        >
          <PageLoading />
        </div>
      )}
      {children}
    </>
  );
}
