import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ThemeControl } from "./theme-control";
import { ThemeProvider } from "./theme-provider";
import { setSystemColorScheme } from "../vitest.setup";

function renderThemeControl() {
  return render(
    <ThemeProvider>
      <ThemeControl />
    </ThemeProvider>,
  );
}

describe("ThemeControl", () => {
  it("saves an explicit selection and applies the matching document theme", async () => {
    const user = userEvent.setup();
    renderThemeControl();

    await user.click(
      await screen.findByRole("button", { name: "Theme: System" }),
    );
    const menu = screen.getByRole("menu", { name: "Theme preference" });
    await user.click(within(menu).getByRole("menuitemradio", { name: "Dark" }));

    expect(
      screen.getByRole("button", { name: "Theme: Dark" }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem("annie-theme")).toBe("dark");
    expect(document.documentElement).toHaveClass("dark");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("restores a saved preference on mount", async () => {
    window.localStorage.setItem("annie-theme", "light");
    renderThemeControl();

    expect(
      await screen.findByRole("button", { name: "Theme: Light" }),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(document.documentElement).not.toHaveClass("dark"),
    );
  });

  it("follows operating-system changes while System is selected", async () => {
    renderThemeControl();
    await screen.findByRole("button", { name: "Theme: System" });

    act(() => setSystemColorScheme(true));
    expect(document.documentElement).toHaveClass("dark");

    act(() => setSystemColorScheme(false));
    expect(document.documentElement).not.toHaveClass("dark");
  });

  it("supports arrow-key selection and restores trigger focus on Escape", async () => {
    const user = userEvent.setup();
    renderThemeControl();

    const trigger = await screen.findByRole("button", {
      name: "Theme: System",
    });
    await user.click(trigger);
    const menu = screen.getByRole("menu");
    expect(
      within(menu).getByRole("menuitemradio", { name: "System" }),
    ).toHaveFocus();

    await user.keyboard("{ArrowDown}{Enter}");
    expect(
      screen.getByRole("button", { name: "Theme: Light" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Theme: Light" }));
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Theme: Light" })).toHaveFocus();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});
