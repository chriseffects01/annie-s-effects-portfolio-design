import { apiRequest } from "@/lib/api-client";

const SESSION_REQUEST_TIMEOUT_MS = 15_000;

export type AdminIdentity = { id: string; email: string };
export type AdminAccountSettings = AdminIdentity & {
  pendingEmail: string | null;
};
export type ProjectStatus = "draft" | "published";
export type ProjectCategory =
  | "brand_story"
  | "social_direction"
  | "campaign_film"
  | "editorial";
export type AdminProjectInput = {
  title: string;
  slug: string;
  description: string;
  category: ProjectCategory;
  year?: number;
  featured?: boolean;
  displayOrder?: number;
  manualPosition?: number | null;
  status?: "draft";
};
export type AdminProjectUpdate = Partial<Omit<AdminProjectInput, "status">>;
export type AdminProject = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: ProjectCategory;
  year?: number;
  status: ProjectStatus;
  featured: boolean;
  displayOrder: number;
  manualPosition?: number | null;
  publishedAt?: string | null;
  media: Array<{
    id: string;
    type: "image" | "video";
    secureUrl: string;
    publicId: string;
    altText?: string;
    displayOrder: number;
    thumbnailUrl?: string;
    durationSeconds?: number;
    resourceType: "image" | "video";
    format: string;
  }>;
  createdAt?: string;
  updatedAt?: string;
};
export type AdminMedia = AdminProject["media"][number];
export type AdminMediaLibraryItem = {
  id: string;
  projectId: string;
  projectTitle: string;
  type: "image" | "video";
  secureUrl: string;
  thumbnailUrl?: string;
  altText?: string;
  uploadedAt: string | null;
  displayOrder: number;
};
export type AdminMediaLibraryFilters = {
  page?: number;
  limit?: number;
  projectId?: string;
  type?: "image" | "video";
  sort?: "newest" | "oldest";
};
export type MediaCleanupStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed";
export type UploadAuthorization = {
  cloudName: string;
  apiKey: string;
  resourceType: "image" | "video";
  uploadUrl: string;
  signature: string;
  timestamp: number;
  uploadParams: {
    asset_folder: string;
    folder: string;
    public_id: string;
    allowed_formats: string;
  };
  clientLimits: { maxFileSizeBytes: number; enforcement: "client-guidance" };
};
export type ContactStatus = "unread" | "read" | "archived";
export type AdminContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactStatus;
  createdAt: string;
  updatedAt: string;
};
export type AdminFeaturedVideo = {
  id: string;
  publicId: string;
  secureUrl: string;
  resourceType: "video";
  format: string;
  durationSeconds?: number;
  createdAt: string;
  updatedAt: string;
};
type List<T> = {
  items: T[];
  pagination: { page: number; limit: number; total: number };
};

const json = (method: string, data?: unknown): RequestInit => ({
  method,
  ...(data === undefined ? {} : { body: JSON.stringify(data) }),
});

export type AdminProjectFilters = {
  status?: ProjectStatus;
  category?: ProjectCategory;
  page?: number;
  limit?: number;
};

function projectListQuery({
  status,
  category,
  page = 1,
  limit = 20,
}: AdminProjectFilters) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (status) query.set("status", status);
  if (category) query.set("category", category);
  return query.toString();
}

function mediaLibraryQuery({
  page = 1,
  limit = 18,
  projectId,
  type,
  sort = "newest",
}: AdminMediaLibraryFilters) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    sort,
  });
  if (projectId) query.set("projectId", projectId);
  if (type) query.set("type", type);
  return query.toString();
}

export const adminService = {
  login: (email: string, password: string) =>
    apiRequest<{ admin: AdminIdentity }>(
      "admin/auth/login",
      json("POST", { email, password }),
    ),
  getSession: () =>
    apiRequest<{ admin: AdminIdentity }>(
      "admin/auth/session",
      {},
      { timeoutMs: SESSION_REQUEST_TIMEOUT_MS, dispatchUnauthorized: false },
    ),
  logout: () =>
    apiRequest<{ message: string }>("admin/auth/logout", json("POST")),
  requestPasswordReset: (email: string) =>
    apiRequest<{ message: string }>(
      "admin/auth/password-reset/request",
      json("POST", { email }),
    ),
  resetPassword: (token: string, password: string) =>
    apiRequest<{ message: string }>(
      "admin/auth/password-reset/confirm",
      json("POST", { token, password }),
    ),
  getAccountSettings: async () =>
    (
      await apiRequest<{ account: AdminAccountSettings }>("admin/account")
    ).account,
  changePassword: (currentPassword: string, newPassword: string, confirmPassword: string) =>
    apiRequest<{ message: string }>(
      "admin/account/password",
      json("POST", { currentPassword, newPassword, confirmPassword }),
    ),
  requestEmailChange: (email: string, currentPassword: string) =>
    apiRequest<{ pendingEmail: string; message: string }>(
      "admin/account/email-change",
      json("POST", { email, currentPassword }),
    ),
  verifyEmailChange: (token: string) =>
    apiRequest<{ message: string }>(
      "admin/account/email-change/verify",
      json("POST", { token }),
    ),
  listProjects: ({
    page = 1,
    limit = 20,
    ...filters
  }: AdminProjectFilters = {}) =>
    apiRequest<List<AdminProject>>(
      `admin/projects?${projectListQuery({ page, limit, ...filters })}`,
    ),
  listAllProjects: async (
    filters: Omit<AdminProjectFilters, "page" | "limit"> = {},
  ) => {
    const limit = 100;
    const first = await adminService.listProjects({
      ...filters,
      page: 1,
      limit,
    });
    const projects = [...first.items];
    const pages = Math.ceil(first.pagination.total / limit);
    for (let page = 2; page <= pages; page += 1) {
      const next = await adminService.listProjects({ ...filters, page, limit });
      projects.push(...next.items);
    }
    return projects;
  },
  listMediaLibrary: ({
    page = 1,
    limit = 18,
    ...filters
  }: AdminMediaLibraryFilters = {}) =>
    apiRequest<List<AdminMediaLibraryItem>>(
      `admin/media?${mediaLibraryQuery({ page, limit, ...filters })}`,
    ),
  getProject: async (id: string) =>
    (
      await apiRequest<{ project: AdminProject }>(
        `admin/projects/${encodeURIComponent(id)}`,
      )
    ).project,
  getProjectPreview: async (id: string) =>
    (
      await apiRequest<{ project: AdminProject }>(
        `admin/projects/${encodeURIComponent(id)}/preview`,
      )
    ).project,
  createProject: async (input: AdminProjectInput) =>
    (
      await apiRequest<{ project: AdminProject }>(
        "admin/projects",
        json("POST", input),
      )
    ).project,
  updateProject: async (id: string, input: AdminProjectUpdate) =>
    (
      await apiRequest<{ project: AdminProject }>(
        `admin/projects/${encodeURIComponent(id)}`,
        json("PATCH", input),
      )
    ).project,
  publishProject: async (id: string) =>
    (
      await apiRequest<{ project: AdminProject }>(
        `admin/projects/${encodeURIComponent(id)}/publish`,
        json("POST"),
      )
    ).project,
  unpublishProject: async (id: string) =>
    (
      await apiRequest<{ project: AdminProject }>(
        `admin/projects/${encodeURIComponent(id)}/unpublish`,
        json("POST"),
      )
    ).project,
  deleteProject: (id: string) =>
    apiRequest<{ message: string }>(
      `admin/projects/${encodeURIComponent(id)}`,
      json("DELETE"),
    ),
  requestUploadSignature: (mediaType: "image" | "video") =>
    apiRequest<UploadAuthorization>(
      "admin/media/upload-signature",
      json("POST", { mediaType }),
    ),
  getFeaturedBehindScenesVideo: async () =>
    (
      await apiRequest<{ video: AdminFeaturedVideo | null }>(
        "admin/behind-scenes-video",
      )
    ).video,
  replaceFeaturedBehindScenesVideo: async (publicId: string) =>
    (
      await apiRequest<{ video: AdminFeaturedVideo }>(
        "admin/behind-scenes-video",
        json("PUT", { publicId }),
      )
    ).video,
  attachVerifiedMedia: async (
    projectId: string,
    publicId: string,
    altText?: string,
  ) =>
    (
      await apiRequest<{ project: AdminProject }>(
        `admin/projects/${encodeURIComponent(projectId)}/media`,
        json("POST", { publicId, ...(altText ? { altText } : {}) }),
      )
    ).project,
  replaceVerifiedMedia: async (
    projectId: string,
    mediaId: string,
    publicId: string,
    altText?: string,
  ) =>
    apiRequest<{
      project: AdminProject;
      oldAssetCleanup: { status: MediaCleanupStatus; message?: string };
    }>(
      `admin/projects/${encodeURIComponent(projectId)}/media/${encodeURIComponent(mediaId)}`,
      json("PATCH", { publicId, ...(altText ? { altText } : {}) }),
    ),
  deleteMedia: (projectId: string, mediaId: string) =>
    apiRequest<{
      project: AdminProject;
      cleanupJob: { status: MediaCleanupStatus };
    }>(
      `admin/projects/${encodeURIComponent(projectId)}/media/${encodeURIComponent(mediaId)}`,
      json("DELETE"),
    ),
  listMessages: (page = 1, limit = 20, status?: ContactStatus) =>
    apiRequest<List<AdminContactMessage>>(
      `admin/contact-messages?page=${page}&limit=${limit}${status ? `&status=${status}` : ""}`,
    ),
  getMessage: async (id: string) =>
    (
      await apiRequest<{ contactMessage: AdminContactMessage }>(
        `admin/contact-messages/${encodeURIComponent(id)}`,
      )
    ).contactMessage,
  updateMessageStatus: async (id: string, status: ContactStatus) =>
    (
      await apiRequest<{ contactMessage: AdminContactMessage }>(
        `admin/contact-messages/${encodeURIComponent(id)}`,
        json("PATCH", { status }),
      )
    ).contactMessage,
};
