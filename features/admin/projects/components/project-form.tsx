"use client";

import Link from "next/link";
import { useProjectEditor } from "@/features/admin/projects/hooks/use-project-editor";
import { ProjectLoading } from "@/features/admin/projects/components/project-loading";
import { ProjectFields } from "@/features/admin/projects/components/project-fields";

export function ProjectForm({ id, initialView }: { id?: string; initialView?: "details" | "media" }) {
  const { project, loading, loadError, error, errorCode, saving, notice, setNotice, save, reload } = useProjectEditor(id);
  if (id && loading) return <ProjectLoading label="Loading project" />;
  if (id && loadError) {
    return (
      <section className="project-form-page">
        <p className="admin-eyebrow">Project unavailable</p>
        <h1>We couldn&apos;t open this project.</h1>
        <p className="project-form-error" role="alert">{loadError}</p>
        <button className="project-secondary-button" onClick={() => void reload()}>Try again</button>
        <Link className="project-back-link" href="/admin/projects">Back to projects</Link>
      </section>
    );
  }
  return <ProjectFields key={id ?? "new-project"} id={id} project={project} initialView={initialView} error={error} errorCode={errorCode} saving={saving} notice={notice} onDismissNotice={() => setNotice(null)} save={save} />;
}
