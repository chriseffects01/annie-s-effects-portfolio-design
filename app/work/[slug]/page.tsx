import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkProjectPage } from "@/components/work-project-page";
import { portfolioBrandName } from "@/features/work/branding";
import { projectService } from "@/features/work/services/project-service";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { WorkProject } from "@/features/work/types";

type WorkProjectRouteProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: WorkProjectRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await projectService.getPublishedProject(slug).catch(() => null);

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
  let project: WorkProject | null;
  let unavailable = false;
  try {
    project = await projectService.getPublishedProject(slug);
  } catch (error) {
    if (error && typeof error === "object" && "status" in error && error.status === 404) {
      notFound();
    }
    project = null;
    unavailable = true;
  }
  if (unavailable) {
    return (
      <main className="portfolio">
        <SiteHeader contactHref="/contact#contact-form" />
        <section className="px-[5vw] py-24 sm:py-32">
          <div className="mx-auto max-w-[1440px] border-t border-[var(--line)] pt-5">
            <h1 className="font-[family-name:var(--serif)] text-4xl">Work is temporarily unavailable.</h1>
            <p className="text-[var(--muted)]">Please try again shortly.</p>
          </div>
        </section>
        <SiteFooter contactHref="/contact#contact-form" />
      </main>
    );
  }

  if (!project) {
    notFound();
  }

  return <WorkProjectPage project={project} />;
}
