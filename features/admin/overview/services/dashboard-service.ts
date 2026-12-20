import { adminService } from "@/features/admin/services/admin-service";
import type {
  AdminContactMessage,
  AdminProject,
} from "@/features/admin/services/admin-service";

const RECENT_LIMIT = 5;

export type AdminDashboardData = {
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  totalMessages: number;
  unreadMessages: number;
  recentProjects: AdminProject[];
  recentMessages: AdminContactMessage[];
};

function timestamp(value?: string): number {
  if (!value) return 0;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export const dashboardService = {
  async getDashboardData(): Promise<AdminDashboardData> {
    const [projects, messagePage, unreadPage] = await Promise.all([
      adminService.listAllProjects(),
      adminService.listMessages(1, RECENT_LIMIT),
      adminService.listMessages(1, 1, "unread"),
    ]);

    return {
      totalProjects: projects.length,
      publishedProjects: projects.filter(
        (project) => project.status === "published",
      ).length,
      draftProjects: projects.filter((project) => project.status === "draft")
        .length,
      totalMessages: messagePage.pagination.total,
      unreadMessages: unreadPage.pagination.total,
      recentProjects: [...projects]
        .sort(
          (first, second) =>
            timestamp(second.createdAt) - timestamp(first.createdAt),
        )
        .slice(0, RECENT_LIMIT),
      recentMessages: [...messagePage.items]
        .sort(
          (first, second) =>
            timestamp(second.createdAt) - timestamp(first.createdAt),
        )
        .slice(0, RECENT_LIMIT),
    };
  },
};
