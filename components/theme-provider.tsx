"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

export const themePreferences = ["light", "dark", "system"] as const;
export type ThemePreference = (typeof themePreferences)[number];

type ThemeContextValue = {
  preference: ThemePreference;
  isInitialized: boolean;
  setPreference: (preference: ThemePreference) => void;
};

const storageKey = "annie-theme";
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function isThemePreference(
  value: string | null,
): value is ThemePreference {
  return themePreferences.some((preference) => preference === value);
}

function applyTheme(preference: ThemePreference, systemPrefersDark: boolean) {
  const isDark =
    preference === "dark" || (preference === "system" && systemPrefersDark);
  const root = document.documentElement;

  root.classList.toggle("dark", isDark);
  root.dataset.theme = isDark ? "dark" : "light";
  root.dataset.themePreference = preference;
  root.style.colorScheme = isDark ? "dark" : "light";
  root.style.backgroundColor = isDark ? "#24231f" : "#f3f0e9";
  root.style.color = isDark ? "#eee9df" : "#292722";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const [isInitialized, setIsInitialized] = useState(false);
  const preferenceRef = useRef<ThemePreference>("system");

  useEffect(() => {
    let initialPreference: ThemePreference = "system";

    try {
      const savedPreference = window.localStorage.getItem(storageKey);
      if (isThemePreference(savedPreference))
        initialPreference = savedPreference;
    } catch {
      // The system preference remains available when browser storage is blocked.
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    preferenceRef.current = initialPreference;
    // Keep the server and first client render aligned until persisted settings are read.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreferenceState(initialPreference);
    applyTheme(initialPreference, mediaQuery.matches);
    setIsInitialized(true);

    const handleSystemChange = (event: MediaQueryListEvent) => {
      if (preferenceRef.current === "system")
        applyTheme("system", event.matches);
    };

    mediaQuery.addEventListener("change", handleSystemChange);
    return () => mediaQuery.removeEventListener("change", handleSystemChange);
  }, []);

  const setPreference = useCallback((nextPreference: ThemePreference) => {
    preferenceRef.current = nextPreference;
    setPreferenceState(nextPreference);
    applyTheme(
      nextPreference,
      window.matchMedia("(prefers-color-scheme: dark)").matches,
    );

    try {
      window.localStorage.setItem(storageKey, nextPreference);
    } catch {
      // The selection still applies for this session when browser storage is blocked.
    }
  }, []);

  const value = useMemo(
    () => ({ preference, isInitialized, setPreference }),
    [preference, isInitialized, setPreference],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");
  return context;
}
