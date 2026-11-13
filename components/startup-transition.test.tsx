import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StartupTransition } from "@/components/startup-transition";
import { ThemeProvider } from "@/components/theme-provider";
import { setSystemColorScheme } from "@/vitest.setup";

const startupThemes = [
  {
    name: "saved Light preference",
    preference: "light",
    systemPrefersDark: true,
    isDark: false,
  },
  {
    name: "saved Dark preference",
    preference: "dark",
    systemPrefersDark: false,
    isDark: true,
  },
  {
    name: "System preference with a dark system theme",
    preference: "system",
    systemPrefersDark: true,
    isDark: true,
  },
  {
    name: "System preference with a light system theme",
    preference: "system",
    systemPrefersDark: false,
    isDark: false,
  },
] as const;

afterEach(() => {
  vi.useRealTimers();
});

describe("StartupTransition", () => {
  it.each(startupThemes)(
    "covers the page until the $name is applied",
    async ({ preference, systemPrefersDark, isDark }) => {
      vi.useFakeTimers();
      window.localStorage.setItem("annie-theme", preference);
      setSystemColorScheme(systemPrefersDark);

      const { container } = render(
        <ThemeProvider>
          <StartupTransition>
            <p>Portfolio content</p>
          </StartupTransition>
        </ThemeProvider>,
      );

      const loadingStatus = screen.getByRole("status");
      const overlay = loadingStatus.closest(".startup-loading-overlay");

      expect(container.firstElementChild).toBe(overlay);
      expect(overlay).toHaveClass("opacity-100");
      expect(overlay?.getAttribute("style")).toContain("position: fixed");
      expect(overlay?.getAttribute("style")).toContain(
        "background-color: inherit",
      );
      expect(document.documentElement.dataset.themePreference).toBe(preference);
      expect(document.documentElement.classList.contains("dark")).toBe(isDark);
      expect(document.documentElement.style.backgroundColor).toBe(
        isDark ? "rgb(36, 35, 31)" : "rgb(243, 240, 233)",
      );

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1199);
      });
      expect(loadingStatus).toBeInTheDocument();
      expect(overlay).toHaveClass("opacity-100");

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1);
      });
      expect(overlay).toHaveClass("opacity-0");
      expect(loadingStatus).toBeInTheDocument();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(300);
      });
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(screen.getByText("Portfolio content")).toBeInTheDocument();
    },
  );
});
