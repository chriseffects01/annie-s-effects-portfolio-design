import { workProjects } from "@/features/work/projects";

export function getWorkProjectBySlug(slug: string) {
  return workProjects.find((project) => project.slug === slug);
}
