import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { AdminAuthProvider } from "@/features/admin/auth/admin-auth-provider";
import { adminService } from "@/features/admin/services/admin-service";
import { usePathname } from "next/navigation";
import { ThemeProvider } from "@/components/theme-provider";

vi.mock("next/navigation", () => ({ usePathname: vi.fn(() => "/admin/projects"), useRouter: () => ({ replace: vi.fn() }) }));
vi.mock("@/features/admin/services/admin-service", () => ({
  adminService: { getSession: vi.fn(), login: vi.fn(), logout: vi.fn() },
}));

describe("AdminShell", () => {
  function renderShell(children: React.ReactNode) {
    return render(
      <ThemeProvider>
        <AdminAuthProvider><AdminShell>{children}</AdminShell></AdminAuthProvider>
      </ThemeProvider>,
    );
  }
  it("renders navigation and backend identity using the current theme surface", async () => {
    vi.mocked(adminService.getSession).mockResolvedValue({ admin: { id: "a1", email: "annie@example.com" } });
    renderShell(<p>Overview content</p>);
    expect(await screen.findByText("annie@example.com")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Admin navigation" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("Overview content")).toBeInTheDocument();
    expect(screen.getByText("Appearance")).toBeInTheDocument();
    expect(document.querySelector(".admin-layout")).toHaveClass("admin-layout");
    for (const label of ["Overview", "Media Library", "Behind-the-Scenes", "Messages", "Settings"]) {
      expect(screen.getByRole("link", { name: new RegExp(label) })).toBeInTheDocument();
    }
  });

  it("opens and closes the mobile navigation with an accessible disclosure button", async () => {
    vi.mocked(adminService.getSession).mockResolvedValue({ admin: { id: "a1", email: "annie@example.com" } });
    renderShell(<p>Content</p>);
    const toggle = await screen.findByRole("button", { name: "Open navigation" });
    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: "Close navigation" })).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("button", { name: "Close navigation" }));
    expect(screen.getByRole("button", { name: "Open navigation" })).toHaveAttribute("aria-expanded", "false");
  });

  it("marks the Behind-the-Scenes section active on its nested routes", async () => {
    vi.mocked(usePathname).mockReturnValue("/admin/behind-the-scenes/new");
    vi.mocked(adminService.getSession).mockResolvedValue({ admin: { id: "a1", email: "annie@example.com" } });
    renderShell(<p>New entry foundation</p>);
    expect(await screen.findByRole("link", { name: /Behind-the-Scenes/ })).toHaveAttribute("aria-current", "page");
  });
});
