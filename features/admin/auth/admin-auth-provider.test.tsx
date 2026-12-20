import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminAuthProvider, useAdminAuth } from "@/features/admin/auth/admin-auth-provider";
import { adminService } from "@/features/admin/services/admin-service";

vi.mock("@/features/admin/services/admin-service", () => ({
  adminService: {
    getSession: vi.fn(), login: vi.fn(), logout: vi.fn(),
  },
}));

function Probe() {
  const auth = useAdminAuth();
  return (
    <div>
      <span data-testid="status">{auth.status}</span>
      <span data-testid="email">{auth.admin?.email ?? "none"}</span>
      <span>{auth.error}</span>
      <button onClick={() => void auth.refreshSession()}>Refresh</button>
      <button onClick={() => void auth.login("annie@example.com", "secret")}>Login</button>
      <button onClick={() => void auth.logout()}>Logout</button>
    </div>
  );
}

function renderProvider() {
  return render(<AdminAuthProvider><Probe /></AdminAuthProvider>);
}

describe("AdminAuthProvider", () => {
  beforeEach(() => {
    vi.mocked(adminService.getSession).mockReset();
    vi.mocked(adminService.login).mockReset();
    vi.mocked(adminService.logout).mockReset();
  });

  it("retrieves the current session once and exposes the backend identity", async () => {
    vi.mocked(adminService.getSession).mockResolvedValue({
      admin: { id: "admin-1", email: "annie@example.com" },
    });
    renderProvider();

    expect(await screen.findByTestId("status")).toHaveTextContent("authenticated");
    expect(screen.getByTestId("email")).toHaveTextContent("annie@example.com");
    expect(adminService.getSession).toHaveBeenCalledOnce();
  });

  it("deduplicates concurrent session refreshes", async () => {
    let resolve: ((value: { admin: { id: string; email: string } }) => void) | undefined;
    vi.mocked(adminService.getSession).mockImplementation(() => new Promise((done) => { resolve = done; }));
    renderProvider();
    await waitFor(() => expect(adminService.getSession).toHaveBeenCalledOnce());
    await act(async () => {
      screen.getByRole("button", { name: "Refresh" }).click();
      resolve?.({ admin: { id: "admin-1", email: "annie@example.com" } });
    });
    expect(adminService.getSession).toHaveBeenCalledOnce();
    expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
  });

  it("handles missing and expired sessions as unauthenticated", async () => {
    vi.mocked(adminService.getSession).mockRejectedValue(Object.assign(new Error("expired"), { status: 401 }));
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated"));
    expect(screen.getByTestId("email")).toHaveTextContent("none");
  });

  it("exposes session network failures and allows a retry", async () => {
    vi.mocked(adminService.getSession)
      .mockRejectedValueOnce(new Error("Network unavailable"))
      .mockResolvedValueOnce({ admin: { id: "admin-1", email: "annie@example.com" } });
    renderProvider();
    expect(await screen.findByTestId("status")).toHaveTextContent("error");
    expect(screen.getByText("Network unavailable")).toBeInTheDocument();
    await act(async () => screen.getByRole("button", { name: "Refresh" }).click());
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("authenticated"));
  });

  it("shows a retryable error for a timed-out session check", async () => {
    vi.mocked(adminService.getSession).mockRejectedValue(
      Object.assign(new Error("Session verification timed out. Please try again."), {
        code: "REQUEST_TIMEOUT",
      }),
    );
    renderProvider();
    expect(await screen.findByTestId("status")).toHaveTextContent("error");
    expect(screen.getByText("Session verification timed out. Please try again.")).toBeInTheDocument();
  });

  it("treats a server error as retryable and recovers on a later check", async () => {
    vi.mocked(adminService.getSession)
      .mockRejectedValueOnce(Object.assign(new Error("Backend unavailable"), { status: 503 }))
      .mockResolvedValueOnce({ admin: { id: "admin-1", email: "annie@example.com" } });
    renderProvider();
    expect(await screen.findByTestId("status")).toHaveTextContent("error");
    await act(async () => screen.getByRole("button", { name: "Refresh" }).click());
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("authenticated"));
  });

  it("does not let an initial session check overwrite a successful login", async () => {
    let rejectSession: ((reason: unknown) => void) | undefined;
    vi.mocked(adminService.getSession).mockImplementation(
      () => new Promise((_, reject) => { rejectSession = reject; }),
    );
    vi.mocked(adminService.login).mockResolvedValue({
      admin: { id: "admin-1", email: "annie@example.com" },
    });
    renderProvider();
    await waitFor(() => expect(adminService.getSession).toHaveBeenCalledOnce());

    await act(async () => screen.getByRole("button", { name: "Login" }).click());
    expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    await act(async () => {
      rejectSession?.(Object.assign(new Error("Required"), { status: 401 }));
    });
    expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    expect(screen.getByTestId("email")).toHaveTextContent("annie@example.com");
  });

  it("does not let a late successful session response replace the logged-in identity", async () => {
    let resolveSession: ((value: { admin: { id: string; email: string } }) => void) | undefined;
    vi.mocked(adminService.getSession).mockImplementation(
      () => new Promise((resolve) => { resolveSession = resolve; }),
    );
    vi.mocked(adminService.login).mockResolvedValue({
      admin: { id: "current-admin", email: "annie@example.com" },
    });
    renderProvider();
    await waitFor(() => expect(adminService.getSession).toHaveBeenCalledOnce());

    await act(async () => screen.getByRole("button", { name: "Login" }).click());
    await act(async () => {
      resolveSession?.({ admin: { id: "stale-admin", email: "old@example.com" } });
    });
    expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    expect(screen.getByTestId("email")).toHaveTextContent("annie@example.com");
  });

  it("clears the identity when a protected API request reports an expired session", async () => {
    vi.mocked(adminService.getSession).mockResolvedValue({ admin: { id: "admin-1", email: "annie@example.com" } });
    renderProvider();
    expect(await screen.findByTestId("status")).toHaveTextContent("authenticated");
    act(() => window.dispatchEvent(new Event("annie:unauthorized")));
    expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    expect(screen.getByTestId("email")).toHaveTextContent("none");
  });

  it("keeps logout authoritative when a session request is still in flight", async () => {
    let resolveSession: ((value: { admin: { id: string; email: string } }) => void) | undefined;
    vi.mocked(adminService.getSession).mockImplementation(
      () => new Promise((resolve) => { resolveSession = resolve; }),
    );
    vi.mocked(adminService.logout).mockResolvedValue({ message: "Logged out." });
    renderProvider();
    await waitFor(() => expect(adminService.getSession).toHaveBeenCalledOnce());

    await act(async () => screen.getByRole("button", { name: "Logout" }).click());
    expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    await act(async () => {
      resolveSession?.({ admin: { id: "admin-1", email: "annie@example.com" } });
    });
    expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    expect(screen.getByTestId("email")).toHaveTextContent("none");
  });

  it("updates auth state after login and logout", async () => {
    vi.mocked(adminService.getSession).mockRejectedValue(Object.assign(new Error("required"), { status: 401 }));
    vi.mocked(adminService.login).mockResolvedValue({ admin: { id: "admin-1", email: "annie@example.com" } });
    vi.mocked(adminService.logout).mockResolvedValue({ message: "Logged out." });
    renderProvider();
    await screen.findByText("unauthenticated");
    await act(async () => screen.getByRole("button", { name: "Login" }).click());
    expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    await act(async () => screen.getByRole("button", { name: "Logout" }).click());
    expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
  });
});
