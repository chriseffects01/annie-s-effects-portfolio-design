"use client";

import { useEffect, useState } from "react";
import { WorkProjectPage } from "@/components/work-project-page";
import { adminService } from "@/features/admin/services/admin-service";
import type { AdminProject } from "@/features/admin/services/admin-service";
import type { WorkProject } from "@/features/work/types";
import { ProjectLoading } from "./project-loading";

const categoryNames: Record<string, string> = {
  brand_story: "Brand story",
  social_direction: "Social direction",
  campaign_film: "Campaign film",
  editorial: "Editorial",
};

function normalizeProject(project: AdminProject): WorkProject {
  const media = [...project.media].sort(
    (left, right) => left.displayOrder - right.displayOrder,
  );
  const cover = media.find((item) => item.type === "image") ?? media[0];
  const video = media.find((item) => item.type === "video");
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    type: `${categoryNames[project.category] ?? project.category}${project.year ? ` · ${project.year}` : ""}`,
    description: project.description,
    image: cover
      ? (cover.thumbnailUrl ?? (cover.type === "video" ? "/placeholder.svg" : cover.secureUrl))
      : "/placeholder.jpg",
    imageAlt: cover?.altText ?? project.title,
    size: "md:col-span-7",
    format: video ? "video" : "image",
    orientation: "landscape",
    ...(video ? { videoSrc: video.secureUrl } : {}),
  };
}

export function ProjectPreview({ id }: { id: string }) {
  const [project, setProject] = useState<WorkProject | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminService.getProjectPreview(id)
      .then((item) => {
        if (active) setProject(normalizeProject(item));
      })
      .catch((reason) => {
        if (active)
          setError(reason instanceof Error ? reason.message : "Project preview could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <ProjectLoading label="Loading project preview" />;
  if (error) {
    return (
      <main className="portfolio">
        <section className="px-[5vw] py-24">
          <p role="alert" className="text-[var(--danger)]">{error}</p>
        </section>
      </main>
    );
  }
  if (!project) return null;

  return (
    <WorkProjectPage
      project={project}
      backHref="/admin/projects"
      backLabel="Back to Projects"
    />
  );
}
