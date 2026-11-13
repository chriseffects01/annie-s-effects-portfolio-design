import { describe, expect, it } from "vitest";
import { themeInitScript } from "@/lib/theme-init-script";
import { setSystemColorScheme } from "@/vitest.setup";

const themeCases = [
  { preference: "light", systemPrefersDark: true, isDark: false },
  { preference: "dark", systemPrefersDark: false, isDark: true },
  { preference: "system", systemPrefersDark: true, isDark: true },
  { preference: "system", systemPrefersDark: false, isDark: false },
] as const;

describe("early theme initialization", () => {
  it.each(themeCases)(
    "applies $preference before hydration",
    ({ preference, systemPrefersDark, isDark }) => {
      window.localStorage.setItem("annie-theme", preference);
      setSystemColorScheme(systemPrefersDark);

      window.eval(themeInitScript);

      expect(document.documentElement.dataset.themePreference).toBe(preference);
      expect(document.documentElement.classList.contains("dark")).toBe(isDark);
      expect(document.documentElement.style.colorScheme).toBe(
        isDark ? "dark" : "light",
      );
      expect(document.documentElement.style.backgroundColor).toBe(
        isDark ? "rgb(36, 35, 31)" : "rgb(243, 240, 233)",
      );
    },
  );
});
