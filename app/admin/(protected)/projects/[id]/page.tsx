import { ProjectForm } from "@/features/admin/projects/components/project-form";
export default async function EditProjectPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  return <ProjectForm id={id} initialView={query.view === "media" ? "media" : "details"} />;
}
