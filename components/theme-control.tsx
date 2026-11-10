"use client";

import { useEffect, useRef, useState } from "react";
import type { FocusEvent, KeyboardEvent } from "react";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { themePreferences, useTheme } from "@/components/theme-provider";

const themeOptions = {
  light: { label: "Light", Icon: Sun },
  dark: { label: "Dark", Icon: Moon },
  system: { label: "System", Icon: Monitor },
} as const;

export function ThemeControl() {
  const { preference, setPreference } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const controlRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const TriggerIcon = themeOptions[preference].Icon;

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!controlRef.current?.contains(event.target as Node)) setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    optionRefs.current[themePreferences.indexOf(preference)]?.focus();

    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen, preference]);

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const activeIndex = optionRefs.current.indexOf(
      document.activeElement as HTMLButtonElement,
    );

    if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex =
        (activeIndex + direction + themePreferences.length) %
        themePreferences.length;
      optionRefs.current[nextIndex]?.focus();
      return;
    }

    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const index = event.key === "Home" ? 0 : themePreferences.length - 1;
      optionRefs.current[index]?.focus();
    }
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null))
      setIsOpen(false);
  }

  return (
    <div className="theme-control" ref={controlRef} onBlur={handleBlur}>
      <button
        className="theme-trigger"
        type="button"
        aria-label={`Theme: ${themeOptions[preference].label}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? "theme-menu" : undefined}
        title={`Theme: ${themeOptions[preference].label}`}
        ref={triggerRef}
        onClick={() => setIsOpen((open) => !open)}
      >
        <TriggerIcon size={15} strokeWidth={1.5} aria-hidden="true" />
      </button>
      {isOpen && (
        <div
          className="theme-menu"
          id="theme-menu"
          role="menu"
          aria-label="Theme preference"
          onKeyDown={handleMenuKeyDown}
        >
          {themePreferences.map((theme, index) => {
            const { label, Icon } = themeOptions[theme];
            const isSelected = preference === theme;

            return (
              <button
                className="theme-menu-option"
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                key={theme}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
                onClick={() => {
                  setPreference(theme);
                  setIsOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                <Icon
                  className="theme-menu-icon"
                  size={16}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>{label}</span>
                {isSelected && (
                  <Check
                    className="theme-menu-check"
                    size={15}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
