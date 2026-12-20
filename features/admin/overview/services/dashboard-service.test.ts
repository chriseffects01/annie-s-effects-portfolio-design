import { beforeEach, describe, expect, it, vi } from "vitest";
import { adminService } from "@/features/admin/services/admin-service";
import { dashboardService } from "./dashboard-service";

vi.mock("@/features/admin/services/admin-service", () => ({
  adminService: {
    listAllProjects: vi.fn(),
    listMessages: vi.fn(),
  },
}));

const projects = [
  {
    id: "p1",
    title: "Older published",
    slug: "older",
    status: "published",
    createdAt: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "p2",
    title: "Newest draft",
    slug: "newest",
    status: "draft",
    createdAt: "2026-02-01T00:00:00.000Z",
  },
  {
    id: "p3",
    title: "Middle published",
    slug: "middle",
    status: "published",
    createdAt: "2025-06-01T00:00:00.000Z",
  },
];

const messagePage = {
  items: [
    {
      id: "m1",
      name: "Alex",
      email: "private@example.com",
      subject: "Older note",
      message: "Private message body",
      status: "read",
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
    },
    {
      id: "m2",
      name: "Sam",
      email: "sam@example.com",
      subject: "Latest inquiry",
      message: "Another private body",
      status: "unread",
      createdAt: "2026-02-01T00:00:00.000Z",
      updatedAt: "2026-02-01T00:00:00.000Z",
    },
  ],
  pagination: { page: 1, limit: 5, total: 14 },
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(adminService.listAllProjects).mockResolvedValue(projects as never);
  vi.mocked(adminService.listMessages)
    .mockResolvedValueOnce(messagePage as never)
    .mockResolvedValueOnce({
      items: [],
      pagination: { page: 1, limit: 1, total: 4 },
    } as never);
});

describe("dashboardService", () => {
  it("derives totals and returns the newest projects and messages", async () => {
    const data = await dashboardService.getDashboardData();

    expect(data).toMatchObject({
      totalProjects: 3,
      publishedProjects: 2,
      draftProjects: 1,
      totalMessages: 14,
      unreadMessages: 4,
    });
    expect(data.recentProjects.map(({ id }) => id)).toEqual(["p2", "p3", "p1"]);
    expect(data.recentMessages.map(({ id }) => id)).toEqual(["m2", "m1"]);
    expect(adminService.listMessages).toHaveBeenNthCalledWith(1, 1, 5);
    expect(adminService.listMessages).toHaveBeenNthCalledWith(2, 1, 1, "unread");
  });

  it("returns useful zero and empty values when no records exist", async () => {
    vi.mocked(adminService.listAllProjects).mockResolvedValue([]);
    vi.mocked(adminService.listMessages)
      .mockReset()
      .mockResolvedValue({
        items: [],
        pagination: { page: 1, limit: 5, total: 0 },
      } as never);

    await expect(dashboardService.getDashboardData()).resolves.toMatchObject({
      totalProjects: 0,
      publishedProjects: 0,
      draftProjects: 0,
      totalMessages: 0,
      unreadMessages: 0,
      recentProjects: [],
      recentMessages: [],
    });
  });

  it("surfaces API failures for the dashboard retry state", async () => {
    vi.mocked(adminService.listAllProjects).mockRejectedValueOnce(
      new Error("Projects unavailable"),
    );
    await expect(dashboardService.getDashboardData()).rejects.toThrow(
      "Projects unavailable",
    );
  });
});
