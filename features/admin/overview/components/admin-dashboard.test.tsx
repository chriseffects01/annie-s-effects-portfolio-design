import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AdminDashboard } from "./admin-dashboard";
import { dashboardService } from "@/features/admin/overview/services/dashboard-service";
import type { AdminDashboardData } from "@/features/admin/overview/services/dashboard-service";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));
vi.mock("@/features/admin/overview/services/dashboard-service", () => ({
  dashboardService: { getDashboardData: vi.fn() },
}));

const data: AdminDashboardData = {
  totalProjects: 8,
  publishedProjects: 5,
  draftProjects: 3,
  totalMessages: 12,
  unreadMessages: 2,
  recentProjects: [{
    id: "p1",
    title: "A recent project",
    slug: "recent",
    description: "Private project description",
    category: "editorial",
    status: "draft",
    featured: false,
    displayOrder: 0,
    media: [],
    createdAt: "2026-02-01T00:00:00.000Z",
  }],
  recentMessages: [{
    id: "m1",
    name: "Alex Sender",
    email: "private@example.com",
    subject: "A recent inquiry",
    message: "Sensitive message body",
    status: "unread",
    createdAt: "2026-02-02T00:00:00.000Z",
    updatedAt: "2026-02-02T00:00:00.000Z",
  }],
};

describe("AdminDashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(dashboardService.getDashboardData).mockResolvedValue(data);
  });

  it("renders metrics, recent activity and all navigation shortcuts", async () => {
    render(<AdminDashboard />);

    expect(await screen.findByText("8")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("A recent project")).toBeInTheDocument();
    expect(screen.getByText("A recent inquiry")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /A recent project/ })).toHaveAttribute(
      "href",
      "/admin/projects",
    );
    expect(screen.queryByText("private@example.com")).not.toBeInTheDocument();
    expect(screen.queryByText("Sensitive message body")).not.toBeInTheDocument();

    const shortcutTargets = [
      ["/admin/projects", /Projects/],
      ["/admin/media", /Media Library/],
      ["/admin/behind-scenes", /Behind-the-Scenes/],
      ["/admin/messages", /Messages/],
      ["/admin/settings", /Settings/],
    ] as const;
    for (const [href, label] of shortcutTargets) {
      expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", href);
    }
    expect(screen.getByRole("navigation", { name: "Studio shortcuts" })).toHaveClass(
      "admin-dashboard-shortcuts",
    );
  });

  it("shows loading state before dashboard data arrives", async () => {
    let finish!: (value: AdminDashboardData) => void;
    vi.mocked(dashboardService.getDashboardData).mockReturnValueOnce(
      new Promise((resolve) => { finish = resolve; }),
    );
    render(<AdminDashboard />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading your studio overview");
    finish({ ...data, recentProjects: [], recentMessages: [] });
    expect(await screen.findByText("No projects yet.")).toBeInTheDocument();
  });

  it("shows empty recent activity when the APIs return no records", async () => {
    vi.mocked(dashboardService.getDashboardData).mockResolvedValue({
      ...data,
      totalProjects: 0,
      publishedProjects: 0,
      draftProjects: 0,
      totalMessages: 0,
      unreadMessages: 0,
      recentProjects: [],
      recentMessages: [],
    });
    render(<AdminDashboard />);

    expect(await screen.findByText("No projects yet.")).toBeInTheDocument();
    expect(screen.getByText("No contact messages yet.")).toBeInTheDocument();
  });

  it("reports API errors and retries the dashboard request", async () => {
    const user = userEvent.setup();
    vi.mocked(dashboardService.getDashboardData)
      .mockRejectedValueOnce(new Error("Dashboard unavailable"))
      .mockResolvedValueOnce(data);
    render(<AdminDashboard />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Dashboard unavailable");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() =>
      expect(dashboardService.getDashboardData).toHaveBeenCalledTimes(2),
    );
    expect(await screen.findByText("A recent project")).toBeInTheDocument();
  });
});
