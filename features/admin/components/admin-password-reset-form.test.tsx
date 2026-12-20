import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminPasswordResetForm } from "@/features/admin/components/admin-password-reset-form";

const { replace, resetPassword } = vi.hoisted(() => ({
  replace: vi.fn(),
  resetPassword: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/features/admin/services/admin-service", () => ({
  adminService: {
    requestPasswordReset: vi.fn(),
    resetPassword,
  },
}));

const token = "A".repeat(43);

describe("AdminPasswordResetForm", () => {
  beforeEach(() => {
    replace.mockReset();
    resetPassword.mockReset();
    window.history.replaceState(null, "", "/admin/reset-password");
  });

  function renderWithToken() {
    window.history.replaceState(
      null,
      "",
      `/admin/reset-password#token=${token}`,
    );
    return render(<AdminPasswordResetForm />);
  }

  it("removes the token fragment, validates confirmation, and resets successfully", async () => {
    resetPassword.mockResolvedValue({ message: "Password reset successfully." });
    renderWithToken();
    fireEvent.change(await screen.findByLabelText("New password"), {
      target: { value: "another-valid-password" },
    });
    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "different-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset password" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The passwords do not match.",
    );
    expect(resetPassword).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "another-valid-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset password" }));
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Your password has been reset.",
    );
    expect(resetPassword).toHaveBeenCalledWith(
      token,
      "another-valid-password",
    );
    expect(window.location.hash).toBe("");
  });

  it("handles invalid links and hides internal reset errors", async () => {
    window.history.replaceState(null, "", "/admin/reset-password#token=invalid");
    render(<AdminPasswordResetForm />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "This reset link is invalid or expired.",
    );
    expect(window.location.hash).toBe("");

    cleanup();
    window.history.replaceState(null, "", "/admin/reset-password");
    resetPassword.mockRejectedValueOnce(
      Object.assign(new Error("Reset rejected"), {
        status: 400,
        code: "INVALID_OR_EXPIRED_RESET_TOKEN",
      }),
    );
    renderWithToken();
    fireEvent.change(await screen.findByLabelText("New password"), {
      target: { value: "another-valid-password" },
    });
    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "another-valid-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset password" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "This reset link is invalid, expired, or already used.",
    );

    cleanup();
    window.history.replaceState(null, "", "/admin/reset-password");
    resetPassword.mockRejectedValueOnce(
      Object.assign(new Error("Internal database details"), {
        status: 500,
        code: "INTERNAL_SERVER_ERROR",
      }),
    );
    renderWithToken();
    fireEvent.change(await screen.findByLabelText("New password"), {
      target: { value: "another-valid-password" },
    });
    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "another-valid-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset password" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't reset your password right now.",
    );
    expect(screen.queryByText("Internal database details")).not.toBeInTheDocument();
  });

  it("shows visibility controls and redirects after a successful reset", async () => {
    resetPassword.mockResolvedValue({ message: "Password reset successfully." });
    renderWithToken();
    fireEvent.click(await screen.findByRole("button", { name: "Show new password" }));
    expect(screen.getByLabelText("New password")).toHaveAttribute("type", "text");
    fireEvent.click(screen.getByRole("button", { name: "Show confirmation" }));
    expect(screen.getByLabelText("Confirm new password")).toHaveAttribute(
      "type",
      "text",
    );
    fireEvent.change(screen.getByLabelText("New password"), {
      target: { value: "another-valid-password" },
    });
    fireEvent.change(screen.getByLabelText("Confirm new password"), {
      target: { value: "another-valid-password" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Reset password" }));
    await waitFor(
      () => expect(replace).toHaveBeenCalledWith("/admin/login?reset=success"),
      { timeout: 2500 },
    );
  });
});
