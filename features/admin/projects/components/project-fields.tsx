"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { projectCategories } from "@/features/admin/projects/hooks/use-admin-projects";
import type { AdminProject, AdminProjectInput, AdminProjectUpdate, ProjectCategory } from "@/features/admin/services/admin-service";
import { NotificationToast } from "@/components/notification-toast";
import { ProjectMediaManager } from "@/features/admin/media/components/project-media-manager";

type DraftForm = { title: string; slug: string; description: string; category: ProjectCategory; year: string; featured: boolean; manualPosition: string };
type FormErrors = Partial<Record<keyof DraftForm, string>>;
type SaveProject = (input: AdminProjectInput | AdminProjectUpdate) => Promise<AdminProject | null>;
type ProjectEditorView = "details" | "media";

function emptyForm(): DraftForm { return { title: "", slug: "", description: "", category: "brand_story", year: "", featured: false, manualPosition: "" }; }
function projectForm(project: AdminProject): DraftForm {
  return { title: project.title, slug: project.slug, description: project.description, category: project.category, year: project.year ? String(project.year) : "", featured: project.featured, manualPosition: project.manualPosition == null ? "" : String(project.manualPosition) };
}
function slugFromTitle(title: string) {
  return title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function ProjectFields({ id, project, initialView = "details", error, errorCode, saving, notice, onDismissNotice, save }: {
  id?: string; project: AdminProject | null; error: string | null; errorCode: string | null;
  initialView?: ProjectEditorView;
  saving: boolean; notice: string | null; onDismissNotice: () => void; save: SaveProject;
}) {
  const router = useRouter();
  const [view, setView] = useState<ProjectEditorView>(initialView);
  const [form, setForm] = useState(() => project ? projectForm(project) : emptyForm());
  const [slugEdited, setSlugEdited] = useState(Boolean(project));
  const [errors, setErrors] = useState<FormErrors>({});
  const [dirty, setDirty] = useState(false);
  const changed = Boolean(id && dirty);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function update<K extends keyof DraftForm>(key: K, value: DraftForm[K]) {
    setDirty(true);
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    if (key === "slug") setSlugEdited(true);
    if (key === "title" && !slugEdited) setForm((current) => ({ ...current, title: value as string, slug: slugFromTitle(value as string) }));
  }

  function validate(): FormErrors {
    const next: FormErrors = {};
    if (!form.title.trim()) next.title = "Enter a project title.";
    else if (form.title.length > 160) next.title = "Use 160 characters or fewer.";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) next.slug = "Use lowercase letters, numbers, and single hyphens.";
    if (!form.description.trim()) next.description = "Enter a project description.";
    else if (form.description.length > 5000) next.description = "Use 5,000 characters or fewer.";
    if (form.year && (!/^\d+$/.test(form.year) || Number(form.year) < 1 || !Number.isSafeInteger(Number(form.year)))) next.year = "Enter a whole year greater than zero.";
    if (id && project?.year && !form.year) next.year = "The current API does not support clearing an existing year.";
    if (form.manualPosition && (!/^\d+$/.test(form.manualPosition) || !Number.isSafeInteger(Number(form.manualPosition)))) next.manualPosition = "Enter a whole number of zero or more.";
    return next;
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    const input = {
      title: form.title.trim(), slug: form.slug, description: form.description.trim(), category: form.category,
      ...(form.year ? { year: Number(form.year) } : {}), featured: form.featured,
      manualPosition: form.manualPosition ? Number(form.manualPosition) : null,
    };
    const result = await save(input as AdminProjectInput | AdminProjectUpdate);
    if (!result) return;
    const savedForm = projectForm(result);
    setForm(savedForm);
    setDirty(false);
    setView("media");
    if (!id) router.replace(`/admin/projects/${encodeURIComponent(result.id)}?view=media`);
  }

  return (
    <section className="project-form-page" aria-labelledby="project-form-title">
      <Link className="project-back-link" href="/admin/projects">← All projects</Link>
      <p className="admin-eyebrow">{view === "media" ? "Project media" : id ? "Edit project" : "New project · Draft"}</p>
      <h1 id="project-form-title">{view === "media" ? "Bring the story to life." : id ? "Refine the story." : "Start a new story."}</h1>
      <p className="project-form-intro">{view === "media" ? "Manage this project’s images and video. You can edit its details at any time." : id ? "Projects are saved as drafts. Add and verify media before publishing." : "Start by saving a draft. The saved project editor will open with local media upload controls."}</p>
      {!id && view === "details" && <aside className="project-media-workflow" aria-label="How to upload project media">
        <p className="admin-eyebrow">Local image &amp; video uploads</p>
        <p>Save this project as a draft first. Then upload files from your device in the project’s Media section.</p>
        <p>Images: JPG, PNG, WEBP up to 20 MiB. Videos: MP4, WEBM, MOV up to 100 MB.</p>
      </aside>}
      {notice && <NotificationToast kind="success" message={notice} onDismiss={onDismissNotice} />}
      {error && <p className="project-feedback is-error" role="alert">{error}</p>}
      {id && project && <div className="project-media-view" hidden={view !== "media"}>
        <ProjectMediaManager key={project.id} initialProject={project} />
      </div>}
      {id && project && view === "media" && <div className="project-form-actions project-media-view-actions">
        <button className="project-secondary-button" type="button" onClick={() => setView("details")}>Edit details</button>
      </div>}
      {view === "details" && <form className="project-form" onSubmit={submit}>
        <div className="project-form-grid">
          <Field label="Project title" error={errors.title} count={`${form.title.length}/160`}><input autoFocus id="title" maxLength={200} value={form.title} onChange={(event) => update("title", event.target.value)} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "title-error" : undefined} /></Field>
          <Field label="URL slug" error={errors.slug ?? (errorCode === "DUPLICATE_SLUG" ? error ?? undefined : undefined)}><input id="slug" value={form.slug} onChange={(event) => update("slug", event.target.value)} aria-invalid={Boolean(errors.slug || errorCode === "DUPLICATE_SLUG")} aria-describedby={errors.slug || errorCode === "DUPLICATE_SLUG" ? "slug-error" : undefined} /><small>anniecreates.com/work/{form.slug || "project-name"}</small></Field>
          <Field label="Category"><select id="category" value={form.category} onChange={(event) => update("category", event.target.value as ProjectCategory)}>{projectCategories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></Field>
          <Field label="Year (optional)" error={errors.year}><input id="year" inputMode="numeric" value={form.year} onChange={(event) => update("year", event.target.value)} aria-invalid={Boolean(errors.year)} aria-describedby={errors.year ? "year-error" : undefined} />{id && project?.year && <small>Clearing an existing year is not supported by the current API.</small>}</Field>
        </div>
        <Field label="Description" error={errors.description} count={`${form.description.length}/5000`}><textarea id="description" rows={7} maxLength={5100} value={form.description} onChange={(event) => update("description", event.target.value)} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? "description-error" : undefined} /></Field>
        <div className="project-form-bottom">
          <label className="project-form-check"><input type="checkbox" checked={form.featured} onChange={(event) => update("featured", event.target.checked)} /> Feature this project on the portfolio</label>
          <Field label="Manual position (optional)" error={errors.manualPosition}><input id="manualPosition" inputMode="numeric" value={form.manualPosition} onChange={(event) => update("manualPosition", event.target.value)} aria-invalid={Boolean(errors.manualPosition)} aria-describedby={errors.manualPosition ? "manualPosition-error" : undefined} placeholder="Automatic" /><small>Leave blank to order by publication date.</small></Field>
        </div>
        {project?.status === "published" && <p className="project-form-note">Changes to this published project are saved immediately. Its visibility remains published.</p>}
        <div className="project-form-actions"><button className="admin-button" type="submit" disabled={saving || (Boolean(id) && !changed)}>{saving ? "Saving…" : id ? "Save changes" : "Create draft"}</button><Link className="project-secondary-button" href="/admin/projects">Cancel</Link></div>
      </form>}
    </section>
  );
}

function Field({ label, error, count, children }: { label: string; error?: string; count?: string; children: React.ReactNode }) {
  const id = label === "Project title" ? "title" : label === "URL slug" ? "slug" : label === "Description" ? "description" : label === "Year (optional)" ? "year" : label === "Manual position (optional)" ? "manualPosition" : "category";
  return <div className="project-field"><div className="project-field-heading"><label htmlFor={id}>{label}</label>{count && <span>{count}</span>}</div>{children}{error && <span id={`${id}-error`} className="project-field-error">{error}</span>}</div>;
}
