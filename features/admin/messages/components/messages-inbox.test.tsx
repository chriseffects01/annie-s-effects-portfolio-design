import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MessagesInbox } from "@/features/admin/messages/components/messages-inbox";
import { adminService } from "@/features/admin/services/admin-service";
import type { AdminContactMessage } from "@/features/admin/services/admin-service";

vi.mock("@/features/admin/services/admin-service", () => ({
  adminService: {
    listMessages: vi.fn(),
    getMessage: vi.fn(),
    updateMessageStatus: vi.fn(),
  },
}));

const sampleMessage: AdminContactMessage = {
  id: "message-1",
  name: "Jordan Lee",
  email: "jordan@example.com",
  subject: "A creative partnership",
  message: "Hello Annie,\nI would love to discuss a project.",
  status: "unread",
  createdAt: "2026-12-17T10:00:00.000Z",
  updatedAt: "2026-12-17T10:00:00.000Z",
};

function page(items = [sampleMessage], total = items.length, page = 1) {
  return { items, pagination: { page, limit: 20, total } };
}

describe("MessagesInbox", () => {
  beforeEach(() => {
    vi.mocked(adminService.listMessages).mockReset().mockResolvedValue(page());
    vi.mocked(adminService.getMessage).mockReset().mockResolvedValue(sampleMessage);
    vi.mocked(adminService.updateMessageStatus).mockReset().mockImplementation(
      async (_id, status) => ({ ...sampleMessage, status, updatedAt: "2026-12-18T10:00:00.000Z" }),
    );
  });

  it("loads the paginated inbox with sender, preview, date, and status", async () => {
    render(<MessagesInbox />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading messages");
    expect(await screen.findByText("Jordan Lee")).toBeInTheDocument();
    expect(screen.getByText("jordan@example.com")).toBeInTheDocument();
    expect(screen.getByText("A creative partnership")).toBeInTheDocument();
    expect(screen.getByText(/I would love to discuss a project/)).toBeInTheDocument();
    expect(screen.getByText("unread")).toBeInTheDocument();
    expect(adminService.listMessages).toHaveBeenCalledWith(1, 20, undefined);
  });

  it("distinguishes an empty inbox from empty filtered results", async () => {
    vi.mocked(adminService.listMessages).mockResolvedValue(page([], 0));
    render(<MessagesInbox />);
    expect(await screen.findByText("No messages yet.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Unread" }));
    expect(await screen.findByText("No unread messages.")).toBeInTheDocument();
  });

  it("filters on the server and keeps the selected filter while paginating", async () => {
    vi.mocked(adminService.listMessages).mockImplementation(async (requestedPage) =>
      page([sampleMessage], 21, requestedPage),
    );
    render(<MessagesInbox />);
    await screen.findByText("Jordan Lee");
    fireEvent.click(screen.getByRole("button", { name: "Unread" }));
    await waitFor(() => expect(adminService.listMessages).toHaveBeenLastCalledWith(1, 20, "unread"));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(adminService.listMessages).toHaveBeenLastCalledWith(2, 20, "unread"));
    expect(screen.getByRole("button", { name: "Unread" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
  });

  it("ignores an older filter response that finishes after the newer one", async () => {
    const resolveAll: ((result: ReturnType<typeof page>) => void)[] = [];
    vi.mocked(adminService.listMessages).mockImplementation(
      () => new Promise((resolve) => resolveAll.push(resolve)),
    );
    render(<MessagesInbox />);
    await waitFor(() => expect(resolveAll).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: "Unread" }));
    await waitFor(() => expect(resolveAll).toHaveLength(2));
    await waitFor(() => resolveAll[1]?.(page([{ ...sampleMessage, id: "new", name: "Current result" }])));
    await screen.findByText("Current result");
    resolveAll[0]?.(page([{ ...sampleMessage, id: "old", name: "Stale result" }]));
    await waitFor(() => expect(screen.queryByText("Stale result")).not.toBeInTheDocument());
    expect(screen.getByText("Current result")).toBeInTheDocument();
  });

  it("loads selected message details and offers a mobile return-to-list action", async () => {
    render(<MessagesInbox />);
    fireEvent.click(await screen.findByRole("button", { name: "Open message: A creative partnership" }));
    const detail = await screen.findByRole("region", { name: "Message details" });
    expect(within(detail).getByText(/Hello Annie,[\s\S]*I would love to discuss a project\./)).toBeInTheDocument();
    expect(within(detail).getByText("Jordan Lee")).toBeInTheDocument();
    expect(within(detail).getByText("jordan@example.com")).toHaveAttribute("href", "mailto:jordan@example.com");
    expect(within(detail).getByText("Received")).toBeInTheDocument();
    expect(within(detail).getByText("Last updated")).toBeInTheDocument();
    expect(adminService.getMessage).toHaveBeenCalledWith("message-1");

    fireEvent.click(within(detail).getByRole("button", { name: /Back to messages/ }));
    expect(await within(detail).findByText("Select a message")).toBeInTheDocument();
    expect(screen.getByText("Jordan Lee")).toBeInTheDocument();
  });

  it("does not display detail from a selection that was superseded", async () => {
    const resolveDetails = new Map<string, (message: AdminContactMessage) => void>();
    vi.mocked(adminService.listMessages).mockResolvedValue(
      page([sampleMessage, { ...sampleMessage, id: "message-2", name: "Taylor Kim", subject: "A second enquiry" }]),
    );
    vi.mocked(adminService.getMessage).mockImplementation(
      (id) => new Promise((resolve) => resolveDetails.set(id, resolve)),
    );
    render(<MessagesInbox />);
    fireEvent.click(await screen.findByRole("button", { name: "Open message: A creative partnership" }));
    fireEvent.click(screen.getByRole("button", { name: "Open message: A second enquiry" }));
    await waitFor(() => expect(resolveDetails.size).toBe(2));
    expect(screen.getByRole("status")).toHaveTextContent("Loading message");
    resolveDetails.get("message-1")?.({ ...sampleMessage, subject: "Stale detail" });
    resolveDetails.get("message-2")?.({ ...sampleMessage, id: "message-2", subject: "Current detail" });
    expect(await screen.findByRole("heading", { name: "Current detail" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Stale detail" })).not.toBeInTheDocument();
  });

  it("updates read, unread, and archived states with feedback", async () => {
    let status: AdminContactMessage["status"] = "unread";
    vi.mocked(adminService.listMessages).mockImplementation(async () =>
      page([{ ...sampleMessage, status }]),
    );
    vi.mocked(adminService.getMessage).mockImplementation(async () => ({ ...sampleMessage, status }));
    vi.mocked(adminService.updateMessageStatus).mockImplementation(async (_id, nextStatus) => {
      status = nextStatus;
      return { ...sampleMessage, status, updatedAt: "2026-12-18T10:00:00.000Z" };
    });
    render(<MessagesInbox />);
    fireEvent.click(await screen.findByRole("button", { name: "Open message: A creative partnership" }));
    const detail = await screen.findByRole("region", { name: "Message details" });

    fireEvent.click(within(detail).getByRole("button", { name: "Mark as read" }));
    expect(await within(detail).findByRole("button", { name: "Mark as unread" })).toBeInTheDocument();
    expect(await within(detail).findByText("Message marked read.")).toBeInTheDocument();
    fireEvent.click(within(detail).getByRole("button", { name: "Mark as unread" }));
    expect(await within(detail).findByRole("button", { name: "Mark as read" })).toBeInTheDocument();
    fireEvent.click(within(detail).getByRole("button", { name: "Archive" }));
    expect(await within(detail).findByText("archived")).toBeInTheDocument();
    expect(within(detail).queryByRole("button", { name: "Archive" })).not.toBeInTheDocument();
    expect(adminService.updateMessageStatus).toHaveBeenNthCalledWith(1, "message-1", "read");
    expect(adminService.updateMessageStatus).toHaveBeenNthCalledWith(2, "message-1", "unread");
    expect(adminService.updateMessageStatus).toHaveBeenNthCalledWith(3, "message-1", "archived");
  });

  it("disables status actions while saving and ignores feedback after selection changes", async () => {
    let resolveUpdate: ((message: AdminContactMessage) => void) | undefined;
    vi.mocked(adminService.listMessages).mockResolvedValue(
      page([sampleMessage, { ...sampleMessage, id: "message-2", name: "Taylor Kim", subject: "A second enquiry" }]),
    );
    vi.mocked(adminService.getMessage).mockImplementation(async (id) =>
      id === "message-1" ? sampleMessage : { ...sampleMessage, id: "message-2", name: "Taylor Kim", subject: "A second enquiry" },
    );
    vi.mocked(adminService.updateMessageStatus).mockImplementation(
      () => new Promise((resolve) => { resolveUpdate = resolve; }),
    );
    render(<MessagesInbox />);
    fireEvent.click(await screen.findByRole("button", { name: "Open message: A creative partnership" }));
    const detail = await screen.findByRole("region", { name: "Message details" });
    fireEvent.click(within(detail).getByRole("button", { name: "Mark as read" }));
    expect(within(detail).getByRole("button", { name: "Updating…" })).toBeDisabled();
    expect(within(detail).getByRole("button", { name: "Archive" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Open message: A second enquiry" }));
    expect(await within(detail).findByRole("heading", { name: "A second enquiry" })).toBeInTheDocument();
    await act(async () => {
      resolveUpdate?.({ ...sampleMessage, status: "read" });
    });
    expect(within(detail).queryByText("Message marked read.")).not.toBeInTheDocument();
  });

  it("retries inbox and detail failures", async () => {
    vi.mocked(adminService.listMessages)
      .mockRejectedValueOnce(new Error("Inbox unavailable"))
      .mockResolvedValueOnce(page());
    vi.mocked(adminService.getMessage)
      .mockRejectedValueOnce(new Error("Message unavailable"))
      .mockResolvedValueOnce(sampleMessage);
    render(<MessagesInbox />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Inbox unavailable");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    fireEvent.click(await screen.findByRole("button", { name: "Open message: A creative partnership" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Message unavailable");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "A creative partnership" })).toBeInTheDocument();
  });

  it("reports failed status changes and keeps the action available for retry", async () => {
    vi.mocked(adminService.updateMessageStatus)
      .mockRejectedValueOnce(new Error("Update unavailable"))
      .mockResolvedValueOnce({ ...sampleMessage, status: "read" });
    render(<MessagesInbox />);
    fireEvent.click(await screen.findByRole("button", { name: "Open message: A creative partnership" }));
    const detail = await screen.findByRole("region", { name: "Message details" });
    fireEvent.click(within(detail).getByRole("button", { name: "Mark as read" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Update unavailable");
    fireEvent.click(within(detail).getByRole("button", { name: "Mark as read" }));
    expect(await within(detail).findByRole("button", { name: "Mark as unread" })).toBeInTheDocument();
  });
});
