"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { mediaService } from "@/features/admin/media/services/media-service";
import type { AdminMediaLibraryItem } from "@/features/admin/services/admin-service";
import { MediaPreview } from "@/features/admin/media/components/project-media-manager";
import { ProjectLoading } from "@/features/admin/projects/components/project-loading";

const pageSize = 18;
type Sort = "newest" | "oldest";
type ProjectOption = { id: string; title: string };
type Listing = {
  key: string;
  items: AdminMediaLibraryItem[];
  pagination: { page: number; limit: number; total: number };
  error: string | null;
};

export function formatMediaDate(value: string | null): string {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

export function MediaLibrary() {
  const [type, setType] = useState<"all" | "image" | "video">("all");
  const [projectId, setProjectId] = useState("all");
  const [sort, setSort] = useState<Sort>("newest");
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [projectRetry, setProjectRetry] = useState(0);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [projectError, setProjectError] = useState<string | null>(null);
  const queryKey = JSON.stringify({ page, projectId, sort, type, retry });
  const [listing, setListing] = useState<Listing>({ key: "", items: [], pagination: { page: 1, limit: pageSize, total: 0 }, error: null });

  useEffect(() => {
    let active = true;
    mediaService.listProjectOptions()
      .then((result) => { if (active) { setProjects(result); setProjectError(null); } })
      .catch((reason: unknown) => { if (active) setProjectError(reason instanceof Error ? reason.message : "Project filters could not be loaded."); });
    return () => { active = false; };
  }, [projectRetry]);

  useEffect(() => {
    let active = true;
    void mediaService.listMediaLibrary({ page, limit: pageSize, sort, ...(projectId === "all" ? {} : { projectId }), ...(type === "all" ? {} : { type }) }).then((result) => {
      if (active) setListing({ key: queryKey, items: result.items, pagination: result.pagination, error: null });
    }).catch((reason: unknown) => {
      if (active) setListing((current) => ({ ...current, key: queryKey, error: reason instanceof Error ? reason.message : "Attached media could not be loaded." }));
    });
    return () => { active = false; };
  }, [page, projectId, queryKey, retry, sort, type]);

  const loading = listing.key !== queryKey;
  const pageCount = Math.max(1, Math.ceil(listing.pagination.total / pageSize));
  if (loading) return <ProjectLoading label="Loading attached media" />;

  return <section className="media-library" aria-labelledby="media-library-title">
    <header className="project-page-heading"><div><p className="admin-eyebrow">Studio workspace · Attached assets</p><h1 id="media-library-title">Media Library</h1></div><Link className="admin-button project-create-link" href="/admin/projects?media=select">Upload media to a project</Link></header>
    <div className="media-library-note"><p><strong>Attached project media only.</strong> This is a browser for files already in use. To upload or replace a local image or video, open a project and use its Media section.</p><p>Supported video files: MP4, WEBM, MOV up to 100 MB. Manage an individual project’s media from its card below.</p></div>
    {listing.error && <div className="project-feedback is-error" role="alert"><span>{listing.error}</span><button onClick={() => setRetry((count) => count + 1)}>Try again</button></div>}
    {projectError && <div className="project-feedback is-error" role="alert"><span>{projectError}</span><button onClick={() => setProjectRetry((count) => count + 1)}>Retry project filters</button></div>}
    <div className="media-filters" aria-label="Organize media">
      <label>Media type<select value={type} onChange={(event) => { setType(event.target.value as "all" | "image" | "video"); setPage(1); }}><option value="all">All types</option><option value="image">Images</option><option value="video">Videos</option></select></label>
      <label>Project<select value={projectId} disabled={Boolean(projectError)} onChange={(event) => { setProjectId(event.target.value); setPage(1); }}><option value="all">All projects</option>{[...projects].sort((a, b) => a.title.localeCompare(b.title)).map((project) => <option key={project.id} value={project.id}>{project.title}</option>)}</select></label>
      <label>Upload date<select value={sort} onChange={(event) => { setSort(event.target.value as Sort); setPage(1); }}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label>
    </div>
    {listing.error ? null : listing.items.length === 0 ? <div className="project-empty"><h2>{listing.pagination.total ? "No media in this selection." : "No attached media yet."}</h2><p>Attach verified media from a project editor to see it here.</p><Link className="admin-button" href="/admin/projects">View projects</Link></div> : <>
      <div className="media-library-grid">{listing.items.map((media) => <article className="media-card media-library-card" key={media.id}>
        <MediaPreview media={media} label={media.altText || `${media.type} in ${media.projectTitle}`} />
        <div className="media-card-details"><div><span className="project-status">{media.type}</span><span className="media-order-label">Order {media.displayOrder + 1}</span></div><p>{media.altText || `${media.type === "image" ? "Image" : "Video"}`}</p><small>{media.projectTitle}</small><time dateTime={media.uploadedAt ?? undefined}>{formatMediaDate(media.uploadedAt)}</time></div>
        <Link className="media-manage-link" href={`/admin/projects/${encodeURIComponent(media.projectId)}?view=media`}>Manage project media</Link>
      </article>)}</div>
      <nav className="project-pagination" aria-label="Media pages"><span>{listing.pagination.total} attached {listing.pagination.total === 1 ? "item" : "items"}</span><div><button disabled={page <= 1} onClick={() => setPage((n) => n - 1)}>Previous</button><span>Page {page} of {pageCount}</span><button disabled={page >= pageCount} onClick={() => setPage((n) => n + 1)}>Next</button></div></nav>
    </>}
  </section>;
}
