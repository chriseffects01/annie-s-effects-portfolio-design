import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkProjectPage } from "@/components/work-project-page";
import { portfolioBrandName } from "@/features/work/branding";
import { workProjects } from "@/features/work/projects";
import { getWorkProjectBySlug } from "@/features/work/queries";

type WorkProjectRouteProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return workProjects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: WorkProjectRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getWorkProjectBySlug(slug);

  if (!project) {
    return { title: `Work | ${portfolioBrandName}` };
  }

  return {
    title: `${project.title} | ${portfolioBrandName}`,
    description: project.description,
  };
}

export default async function Page({ params }: WorkProjectRouteProps) {
  const { slug } = await params;
  const project = getWorkProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return <WorkProjectPage project={project} />;
}
