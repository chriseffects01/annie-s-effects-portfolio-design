import { ProjectList } from "@/features/admin/projects/components/project-list";

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ media?: string }>;
}) {
  const query = await searchParams;
  return <ProjectList mediaSelect={query.media === "select"} />;
}
