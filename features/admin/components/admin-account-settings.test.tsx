import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminAccountSettings } from "@/features/admin/components/admin-account-settings";
import { AdminEmailVerification } from "@/features/admin/components/admin-email-verification";
import { adminService } from "@/features/admin/services/admin-service";

const { replace, refreshSession } = vi.hoisted(() => ({
  replace: vi.fn(),
  refreshSession: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/features/admin/auth/admin-auth-provider", () => ({
  useAdminAuth: () => ({
    admin: { id: "admin-1", email: "annie@example.com" },
    refreshSession,
  }),
}));
vi.mock("@/features/admin/services/admin-service", () => ({
  adminService: {
    getAccountSettings: vi.fn(),
    changePassword: vi.fn(),
    requestEmailChange: vi.fn(),
    verifyEmailChange: vi.fn(),
  },
}));

describe("Admin account settings", () => {
  beforeEach(() => {
    replace.mockReset();
    refreshSession.mockReset().mockResolvedValue(undefined);
    vi.mocked(adminService.getAccountSettings).mockReset();
    vi.mocked(adminService.changePassword).mockReset();
    vi.mocked(adminService.requestEmailChange).mockReset();
    vi.mocked(adminService.verifyEmailChange).mockReset();
    vi.mocked(adminService.getAccountSettings).mockResolvedValue({
      id: "admin-1",
      email: "annie@example.com",
      pendingEmail: null,
    });
    window.history.replaceState(null, "", "/admin/settings");
  });

  it("renders the current email and pending verification status", async () => {
    vi.mocked(adminService.getAccountSettings).mockResolvedValue({
      id: "admin-1",
      email: "annie@example.com",
      pendingEmail: "annie.new@example.com",
    });

    render(<AdminAccountSettings />);

    expect(await screen.findByText("annie@example.com")).toBeInTheDocument();
    expect(await screen.findByText(/Verification is pending for/)).toHaveTextContent(
      "annie.new@example.com",
    );
    expect(screen.getByRole("heading", { name: "Change password" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Change email" })).toBeInTheDocument();
  });

  it("validates password length, confirmation, and unchanged passwords", async () => {
    render(<AdminAccountSettings />);
    const currentPassword = screen.getByLabelText("Current password");
    const newPassword = screen.getByLabelText("New password");
    const confirmation = screen.getByLabelText("Confirm new password");

    fireEvent.change(currentPassword, { target: { value: "current-valid-password" } });
    fireEvent.change(newPassword, { target: { value: "short" } });
    fireEvent.change(confirmation, { target: { value: "short" } });
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "between 12 and 128 characters",
    );

    fireEvent.change(newPassword, { target: { value: "another-valid-password" } });
    fireEvent.change(confirmation, { target: { value: "not-the-same-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The new passwords do not match.",
    );
    expect(adminService.changePassword).not.toHaveBeenCalled();

    fireEvent.change(newPassword, { target: { value: "current-valid-password" } });
    fireEvent.change(confirmation, { target: { value: "current-valid-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "differs from your current password",
    );
    expect(adminService.changePassword).not.toHaveBeenCalled();
  });

  it("shows loading, server errors, and success feedback for password changes", async () => {
    let resolveChange: (() => void) | undefined;
    vi.mocked(adminService.changePassword).mockImplementation(
      () => new Promise((resolve) => { resolveChange = () => resolve({ message: "Changed" }); }),
    );
    render(<AdminAccountSettings />);
    fireEvent.change(screen.getByLabelText("Current password"), {
      target: { value: "current-valid-password" },
    });
    fireEvent.change(screen.getByLabelText("New password"), {
      target: { value: "another-valid-password" },
    });
    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "another-valid-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    expect(await screen.findByRole("button", { name: "Updating password…" })).toBeDisabled();
    resolveChange?.();
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Password updated. Your other sessions have been signed out.",
    );

    cleanup();
    vi.mocked(adminService.changePassword).mockRejectedValueOnce(
      new Error("Current password is incorrect."),
    );
    render(<AdminAccountSettings />);
    fireEvent.change(screen.getByLabelText("Current password"), {
      target: { value: "wrong-current-password" },
    });
    fireEvent.change(screen.getByLabelText("New password"), {
      target: { value: "another-valid-password" },
    });
    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "another-valid-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    expect(await screen.findByText("Current password is incorrect.")).toHaveAttribute(
      "role",
      "alert",
    );
  });

  it("validates email and reports request success or failure", async () => {
    render(<AdminAccountSettings />);
    const email = screen.getByLabelText("New email address");
    const currentPassword = screen.getByLabelText("Confirm with current password");

    fireEvent.change(email, { target: { value: "bad-email" } });
    fireEvent.change(currentPassword, { target: { value: "current-valid-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Send verification link" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Enter a valid email address.");
    expect(adminService.requestEmailChange).not.toHaveBeenCalled();

    vi.mocked(adminService.requestEmailChange).mockResolvedValue({
      pendingEmail: "annie.new@example.com",
      message: "A verification link has been sent.",
    });
    fireEvent.change(email, { target: { value: "ANNIE.NEW@EXAMPLE.COM" } });
    fireEvent.click(screen.getByRole("button", { name: "Send verification link" }));
    expect(await screen.findByText("A verification link has been sent to annie.new@example.com.")).toHaveAttribute(
      "role",
      "status",
    );
    expect(adminService.requestEmailChange).toHaveBeenCalledWith(
      "annie.new@example.com",
      "current-valid-password",
    );
  });

  it("removes the verification token from the URL and reports success or failure", async () => {
    const token = "A".repeat(43);
    window.history.replaceState(null, "", `/admin/verify-email#token=${token}`);
    vi.mocked(adminService.verifyEmailChange).mockResolvedValue({
      message: "Verified",
    });

    const { unmount } = render(<AdminEmailVerification />);
    expect(await screen.findByText(/Your new email address is verified/)).toHaveAttribute(
      "role",
      "status",
    );
    expect(window.location.hash).toBe("");
    expect(adminService.verifyEmailChange).toHaveBeenCalledWith(token);
    expect(refreshSession).toHaveBeenCalledOnce();

    unmount();
    window.history.replaceState(null, "", `/admin/verify-email#token=${token}`);
    vi.mocked(adminService.verifyEmailChange).mockRejectedValueOnce(
      Object.assign(new Error("Internal database failure"), {
        code: "INVALID_OR_EXPIRED_EMAIL_CHANGE_TOKEN",
      }),
    );
    render(<AdminEmailVerification />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "invalid, expired, or already used",
    );
    expect(screen.queryByText("Internal database failure")).not.toBeInTheDocument();
  });
});
