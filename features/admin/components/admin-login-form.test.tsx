import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminLoginForm } from "@/features/admin/components/admin-login-form";
import { AdminAuthProvider } from "@/features/admin/auth/admin-auth-provider";
import { adminService } from "@/features/admin/services/admin-service";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/features/admin/services/admin-service", () => ({
  adminService: { getSession: vi.fn(), login: vi.fn(), logout: vi.fn() },
}));

function renderForm() {
  vi.mocked(adminService.getSession).mockRejectedValue(Object.assign(new Error("Required"), { status: 401 }));
  return render(<AdminAuthProvider><AdminLoginForm nextPath="/admin/projects" /></AdminAuthProvider>);
}

describe("AdminLoginForm", () => {
  beforeEach(() => { replace.mockReset(); vi.mocked(adminService.login).mockReset(); });

  it("shows a welcome notification after login, then redirects to the Admin overview", async () => {
    vi.mocked(adminService.login).mockResolvedValue({ admin: { id: "a1", email: "annie@example.com" } });
    renderForm();
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "annie@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Welcome back. Your studio is ready.",
    );
    expect(replace).not.toHaveBeenCalled();
    await waitFor(() => expect(replace).toHaveBeenCalledWith("/admin"), {
      timeout: 3000,
    });
    expect(adminService.login).toHaveBeenCalledWith("annie@example.com", "secret");
  });

  it("shows safe invalid credential and network errors", async () => {
    vi.mocked(adminService.login).mockRejectedValueOnce(new Error("Email or password is incorrect."));
    renderForm();
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "annie@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Email or password is incorrect.");
    expect(replace).not.toHaveBeenCalled();
    vi.mocked(adminService.login).mockRejectedValueOnce(new Error("The service is temporarily unavailable."));
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("temporarily unavailable");
    expect(replace).not.toHaveBeenCalled();
  });

  it("supports password visibility and required-field validation", () => {
    renderForm();
    const password = screen.getByLabelText("Password");
    expect(password).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("Email address")).toBeRequired();
    expect(password).toBeRequired();
    expect(screen.getByRole("link", { name: "Forgot password?" })).toHaveAttribute(
      "href",
      "/admin/forgot-password",
    );
  });

  it("shows a one-time confirmation after a password reset", async () => {
    window.history.replaceState(null, "", "/admin/login?reset=success");
    render(
      <AdminAuthProvider>
        <AdminLoginForm nextPath="/admin" passwordResetComplete />
      </AdminAuthProvider>,
    );

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Your password has been reset. Sign in with your new password.",
    );
    expect(window.location.search).toBe("");
  });

  it("prevents concurrent duplicate submissions", async () => {
    let resolve: ((value: { admin: { id: string; email: string } }) => void) | undefined;
    vi.mocked(adminService.login).mockImplementation(() => new Promise((done) => { resolve = done; }));
    renderForm();
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "annie@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    fireEvent.click(screen.getByRole("button", { name: "Signing in…" }));
    expect(adminService.login).toHaveBeenCalledOnce();
    resolve?.({ admin: { id: "a1", email: "annie@example.com" } });
    await screen.findByRole("status");
    fireEvent.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(replace).toHaveBeenCalledWith("/admin");
  });
});
