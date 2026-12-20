import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ProtectedAdminLayout from "@/app/admin/(protected)/layout";
import { AdminAuthProvider } from "@/features/admin/auth/admin-auth-provider";
import { useAdminAuth } from "@/features/admin/auth/admin-auth-provider";
import { adminService } from "@/features/admin/services/admin-service";
import { ThemeProvider } from "@/components/theme-provider";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ usePathname: () => "/admin/projects", useRouter: () => ({ replace }) }));
vi.mock("@/features/admin/services/admin-service", () => ({
  adminService: { getSession: vi.fn(), login: vi.fn(), logout: vi.fn() },
}));

function mount() {
  return render(
    <ThemeProvider>
      <AdminAuthProvider>
        <ProtectedAdminLayout><p>Private projects view</p></ProtectedAdminLayout>
      </AdminAuthProvider>
    </ThemeProvider>,
  );
}

function LoginAction() {
  const { login } = useAdminAuth();
  return <button onClick={() => void login("annie@example.com", "secret")}>Complete login</button>;
}

describe("ProtectedAdminLayout", () => {
  beforeEach(() => replace.mockReset());

  it("restores a protected page after a refresh when the session is valid", async () => {
    let resolve: ((value: { admin: { id: string; email: string } }) => void) | undefined;
    vi.mocked(adminService.getSession).mockImplementation(() => new Promise((done) => { resolve = done; }));
    mount();
    expect(screen.getByRole("status")).toHaveTextContent("Checking Admin session");
    expect(screen.queryByText("Private projects view")).not.toBeInTheDocument();
    resolve?.({ admin: { id: "a1", email: "annie@example.com" } });
    expect(await screen.findByText("Private projects view")).toBeInTheDocument();
  });

  it("opens the dashboard after login even when the initial session check returns later", async () => {
    let rejectSession: ((reason: unknown) => void) | undefined;
    vi.mocked(adminService.getSession).mockImplementation(
      () => new Promise((_, reject) => { rejectSession = reject; }),
    );
    vi.mocked(adminService.login).mockResolvedValue({
      admin: { id: "a1", email: "annie@example.com" },
    });
    render(
      <ThemeProvider>
        <AdminAuthProvider>
          <LoginAction />
          <ProtectedAdminLayout><p>Private projects view</p></ProtectedAdminLayout>
        </AdminAuthProvider>
      </ThemeProvider>,
    );
    screen.getByRole("button", { name: "Complete login" }).click();
    expect(await screen.findByText("Private projects view")).toBeInTheDocument();
    rejectSession?.(Object.assign(new Error("Required"), { status: 401 }));
    await waitFor(() => expect(screen.getByText("Private projects view")).toBeInTheDocument());
    expect(replace).not.toHaveBeenCalled();
  });

  it("shows a retry action after session verification fails", async () => {
    vi.mocked(adminService.getSession)
      .mockRejectedValueOnce(Object.assign(new Error("Backend unavailable"), { status: 503 }))
      .mockResolvedValueOnce({ admin: { id: "a1", email: "annie@example.com" } });
    mount();
    const retry = await screen.findByRole("button", { name: "Try again" });
    retry.click();
    expect(await screen.findByText("Private projects view")).toBeInTheDocument();
  });

  it("redirects an unauthenticated visitor back to login with their destination", async () => {
    vi.mocked(adminService.getSession).mockRejectedValue(Object.assign(new Error("Required"), { status: 401 }));
    mount();
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/admin/login?next=%2Fadmin%2Fprojects"));
    expect(screen.queryByText("Private projects view")).not.toBeInTheDocument();
  });
});
