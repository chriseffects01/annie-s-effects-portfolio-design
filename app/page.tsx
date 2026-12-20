import { PortfolioHome } from '@/components/portfolio-home'
import { projectService } from "@/features/work/services/project-service";
import type { WorkProject } from "@/features/work/types";

export const dynamic = "force-dynamic";

export default async function Page() {
  let projects: WorkProject[];
  let hasError = false;
  try {
    const result = await projectService.getPublishedProjects({ featured: true });
    projects = result.items;
  } catch {
    projects = [];
    hasError = true;
  }
  return <PortfolioHome projects={projects} hasError={hasError} />;
}
