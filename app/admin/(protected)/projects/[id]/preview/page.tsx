import { ProjectPreview } from "@/features/admin/projects/components/project-preview";

export default async function ProjectPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProjectPreview id={id} />;
}
