import { apiRequest } from "@/lib/api-client";

export type ProjectMedia = {
  id: string;
  type: "image" | "video";
  secureUrl: string;
  thumbnailUrl?: string;
  altText?: string;
  displayOrder: number;
};

export type PublishedProject = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  year?: number;
  media: ProjectMedia[];
  featured: boolean;
  displayOrder: number;
};

export type WorkProject = {
  id: string; slug: string; title: string; type: string; description: string;
  image: string; imageAlt: string; size: string; format: "image" | "video";
  orientation: "landscape" | "portrait"; videoSrc?: string;
};

const categoryNames: Record<string, string> = {
  brand_story: "Brand story", social_direction: "Social direction",
  campaign_film: "Campaign film", editorial: "Editorial",
};

export function toWorkProject(project: PublishedProject, index: number): WorkProject | null {
  const media = [...project.media].sort((a, b) => a.displayOrder - b.displayOrder);
  const cover = media.find((item) => item.type === "image") ?? media[0];
  if (!cover) return null;
  const video = media.find((item) => item.type === "video");
  return {
    id: project.id, slug: project.slug, title: project.title,
    type: `${categoryNames[project.category] ?? project.category}${project.year ? ` · ${project.year}` : ""}`,
    description: project.description, image: cover.thumbnailUrl ?? (cover.type === "video" ? "/placeholder.svg" : cover.secureUrl),
    imageAlt: cover.altText ?? project.title, size: index % 2 === 1 ? "md:col-span-5 md:mt-28" : "md:col-span-7",
    format: video ? "video" : "image", orientation: "landscape",
    ...(video ? { videoSrc: video.secureUrl } : {}),
  };
}

type ProjectList = { items: PublishedProject[]; pagination: { page: number; limit: number; total: number } };

export const projectService = {
  getPublishedProjects: async (filters: { featured?: boolean } = {}) => {
    const query = new URLSearchParams({ page: "1", limit: "100" });
    if (filters.featured !== undefined) {
      query.set("featured", String(filters.featured));
    }
    const result = await apiRequest<ProjectList>(`projects?${query.toString()}`);
    return { ...result, items: result.items.map(toWorkProject).filter((item): item is WorkProject => item !== null) };
  },
  getPublishedProject: async (slug: string) =>
    toWorkProject((await apiRequest<{ project: PublishedProject }>(`projects/${encodeURIComponent(slug)}`)).project, 0),
};
