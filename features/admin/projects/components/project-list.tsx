"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { useAdminProjects, projectCategories } from "@/features/admin/projects/hooks/use-admin-projects";
import type { AdminProject } from "@/features/admin/services/admin-service";
import { ProjectLoading } from "@/features/admin/projects/components/project-loading";
import { NotificationToast } from "@/components/notification-toast";

const pageSize = 12;
const categoryLabel = (value: string) => projectCategories.find((item) => item.value === value)?.label ?? value;

export function ProjectList({ mediaSelect = false }: { mediaSelect?: boolean }) {
  const { projects, loading, error, loadError, notice, pendingId, reload, setNotice, update, publish, remove } = useAdminProjects();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<AdminProject | null>(null);

  const filtered = useMemo(() => projects.filter((project) =>
    project.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()) &&
    (status === "all" || project.status === status) &&
    (category === "all" || project.category === category),
  ), [category, projects, search, status]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  async function confirmDelete() {
    if (!deleting) return;
    if (await remove(deleting.id)) {
      setDeleting(null);
      setPage((current) => Math.min(current, Math.max(1, Math.ceil((filtered.length - 1) / pageSize))));
    }
  }

  if (loading) return <ProjectLoading label="Loading projects" />;

  return (
    <section className="project-management" aria-labelledby="projects-title">
      <header className="project-page-heading">
        <div><p className="admin-eyebrow">{mediaSelect ? "Media Library · Choose a project" : "Annie Creates · Studio"}</p><h1 id="projects-title">{mediaSelect ? "Manage project media." : "Projects"}</h1></div>
        <Link className="admin-button project-create-link" href="/admin/projects/new">Create project</Link>
      </header>
      {mediaSelect && (
        <p className="project-media-selection-note">
          Select a project to upload, replace, or remove its attached media. Selecting a project does not open the metadata editor.
        </p>
      )}
      {loadError && <div className="project-feedback is-error" role="alert"><span>{loadError}</span><button onClick={() => void reload()}>Try again</button></div>}
      {error && <div className="project-feedback is-error" role="alert">{error}</div>}
      {notice && <NotificationToast kind="success" message={notice} onDismiss={() => setNotice(null)} />}
      <div className="project-filters" aria-label="Filter projects">
        <label className="project-search">Search titles<input type="search" value={search} placeholder="Find a project" onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></label>
        <label>Status<select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="all">All statuses</option><option value="draft">Draft</option><option value="published">Published</option></select></label>
        <label>Category<select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}><option value="all">All categories</option>{projectCategories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
      </div>
      {projects.length === 0 && loadError ? (
        <div className="project-empty"><h2>Projects are unavailable.</h2><p>Try again once the service is responding.</p></div>
      ) : projects.length === 0 ? (
        <div className="project-empty"><p className="admin-eyebrow">A fresh canvas</p><h2>No projects yet.</h2><p>Create a draft to begin building your portfolio.</p><Link className="admin-button" href="/admin/projects/new">Create first project</Link></div>
      ) : filtered.length === 0 ? (
        <div className="project-empty"><h2>No matching projects.</h2><p>Try another title, status, or category.</p><button className="project-text-button" onClick={() => { setSearch(""); setStatus("all"); setCategory("all"); }}>Clear filters</button></div>
      ) : (
        <>
          <div className="project-list" aria-label="Projects">
            {pageItems.map((project) => <ProjectRow key={project.id} project={project} mediaSelect={mediaSelect} pending={pendingId === project.id} onFeature={(featured) => update(project.id, { featured }, featured ? "Project featured." : "Project unfeatured.")} onOrder={(manualPosition) => update(project.id, { manualPosition }, manualPosition === null ? "Automatic display order restored." : "Display order saved.")} onPublish={() => publish(project)} onDelete={() => setDeleting(project)} />)}
          </div>
          <nav className="project-pagination" aria-label="Project pages">
            <span>{filtered.length} {filtered.length === 1 ? "project" : "projects"}</span>
            <div><button disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button><span>Page {page} of {pageCount}</span><button disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)}>Next</button></div>
          </nav>
        </>
      )}
      <Dialog.Root open={Boolean(deleting)} onOpenChange={(open) => { if (!open) setDeleting(null); }}>
        <Dialog.Portal>
          <Dialog.Backdrop className="project-dialog-backdrop" />
          <Dialog.Popup className="project-dialog">
            <p className="admin-eyebrow">Confirm removal</p>
            <Dialog.Title className="project-dialog-title">Remove this project?</Dialog.Title>
            <Dialog.Description className="project-dialog-description">“{deleting?.title}” will be removed from the active portfolio. Its media cleanup follows the backend’s deletion process. This cannot be undone from this dashboard.</Dialog.Description>
            {error && <p className="project-field-error" role="alert">{error}</p>}
            <div className="project-dialog-actions"><Dialog.Close className="project-secondary-button">Keep project</Dialog.Close><button className="project-danger-button" disabled={Boolean(pendingId)} onClick={() => void confirmDelete()}>{pendingId === deleting?.id ? "Removing…" : "Remove project"}</button></div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}

function ProjectRow({ project, mediaSelect, pending, onFeature, onOrder, onPublish, onDelete }: {
  project: AdminProject; mediaSelect: boolean; pending: boolean; onFeature: (featured: boolean) => void;
  onOrder: (order: number | null) => void; onPublish: () => void; onDelete: () => void;
}) {
  const [order, setOrder] = useState(
    (project.manualPosition ?? null) === null ? "" : String(project.manualPosition),
  );
  const validOrder = /^\d+$/.test(order) && Number.isSafeInteger(Number(order));
  const isOrderClear = order === "";
  const validOrderUpdate = isOrderClear || validOrder;
  const manualPosition = project.manualPosition ?? null;
  return (
    <article className="project-row">
      <div className="project-row-main"><div className="project-row-title"><h2>{mediaSelect ? <Link className="project-media-select-link" href={`/admin/projects/${encodeURIComponent(project.id)}?view=media`}>{project.title}</Link> : project.title}</h2><span className={`project-status is-${project.status}`}>{project.status}</span>{project.featured && <span className="project-featured-label">Featured</span>}</div><p>{categoryLabel(project.category)}{project.year ? ` · ${project.year}` : ""} <span>/{project.slug}</span></p></div>
      <div className="project-row-actions">
        <label className="project-feature-control"><input type="checkbox" checked={project.featured} disabled={pending} onChange={(event) => onFeature(event.target.checked)} /> Featured</label>
        <label className="project-order-control">Order<input type="number" min={0} step={1} aria-label={`Display order for ${project.title}`} aria-invalid={!validOrderUpdate} inputMode="numeric" placeholder="Auto" value={order} disabled={pending} onChange={(event) => setOrder(event.target.value)} onBlur={() => {
          if (!validOrderUpdate) return;
          if (isOrderClear && manualPosition !== null) onOrder(null);
          if (!isOrderClear && Number(order) !== manualPosition) onOrder(Number(order));
        }} /></label>
        <Link className="project-row-link" href={`/admin/projects/${encodeURIComponent(project.id)}`}>Edit</Link>
        <Link className="project-row-link" href={`/admin/projects/${encodeURIComponent(project.id)}?view=media`}>Manage media</Link>
        <Link className="project-row-link" href={`/admin/projects/${encodeURIComponent(project.id)}/preview`}>Preview</Link>
        <button className="project-row-link" disabled={pending} onClick={onPublish}>{pending ? "Saving…" : project.status === "draft" ? "Publish" : "Unpublish"}</button>
        <button className="project-row-delete" disabled={pending} onClick={onDelete}>Delete</button>
      </div>
    </article>
  );
}
