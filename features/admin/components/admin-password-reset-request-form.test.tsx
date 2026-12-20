import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminPasswordResetRequestForm } from "@/features/admin/components/admin-password-reset-request-form";

const { requestPasswordReset } = vi.hoisted(() => ({
  requestPasswordReset: vi.fn(),
}));
vi.mock("@/features/admin/services/admin-service", () => ({
  adminService: {
    requestPasswordReset,
    resetPassword: vi.fn(),
  },
}));

describe("AdminPasswordResetRequestForm", () => {
  beforeEach(() => {
    requestPasswordReset.mockReset();
  });

  it("shows a generic confirmation after requesting a reset link", async () => {
    requestPasswordReset.mockResolvedValue({ message: "generic" });
    render(<AdminPasswordResetRequestForm />);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "annie@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "If an account exists for that email, a password reset link will be sent.",
    );
    expect(requestPasswordReset).toHaveBeenCalledWith("annie@example.com");
  });

  it("prevents duplicate requests while one is in progress", async () => {
    let resolveRequest: (() => void) | undefined;
    requestPasswordReset.mockImplementation(
      () => new Promise<void>((resolve) => { resolveRequest = resolve; }),
    );
    render(<AdminPasswordResetRequestForm />);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "annie@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    fireEvent.click(screen.getByRole("button", { name: "Sending request…" }));
    expect(requestPasswordReset).toHaveBeenCalledOnce();
    resolveRequest?.();
    expect(await screen.findByRole("status")).toHaveTextContent(
      "If an account exists for that email",
    );
  });

  it("reports a safe failure without exposing provider details", async () => {
    requestPasswordReset.mockRejectedValueOnce(
      new Error("Internal provider details"),
    );
    cleanup();
    render(<AdminPasswordResetRequestForm />);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "annie@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't process your request right now.",
    );
    expect(screen.queryByText("Internal provider details")).not.toBeInTheDocument();
  });
});
