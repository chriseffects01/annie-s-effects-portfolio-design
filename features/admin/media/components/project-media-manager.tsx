"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import { NotificationToast } from "@/components/notification-toast";
import { useProjectMedia } from "@/features/admin/media/hooks/use-project-media";
import { UploadPageWarning } from "@/features/admin/media/components/upload-page-warning";
import type { AdminMedia, AdminProject } from "@/features/admin/services/admin-service";

export function ProjectMediaManager({ initialProject }: { initialProject: AdminProject }) {
  const { project, busy, progress, stage, uploadWarningActive, error, notice, pendingAsset, submit, retryAttachment, remove, setNotice } = useProjectMedia(initialProject);
  const [type, setType] = useState<"image" | "video">("image");
  const [altText, setAltText] = useState("");
  const [deleting, setDeleting] = useState<AdminMedia | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function addSelected(file?: File) {
    if (!file) return;
    const success = await submit(file, type, altText);
    if (success) setAltText("");
    if (input.current) input.current.value = "";
  }

  async function confirmDelete() {
    if (!deleting) return;
    if (await remove(deleting.id)) setDeleting(null);
  }

  const operationMessage =
    stage === "preparing" ? "Preparing secure upload…" :
    stage === "uploading" ? `Uploading file… ${progress}%` :
    stage === "verifying" ? "Verifying and attaching media…" :
    stage === "removing" ? "Removing media…" : null;

  return (
    <section id="project-media" className="media-project-manager" aria-labelledby="project-media-title">
      <div className="media-section-heading"><div><p className="admin-eyebrow">Project assets · Local uploads</p><h2 id="project-media-title">Upload &amp; manage media</h2></div><span>{project.media.length} items</span></div>
      {error && <div className="project-feedback is-error" role="alert"><span>{error}</span>{pendingAsset && <button onClick={() => void retryAttachment()} disabled={busy}>Retry verification</button>}</div>}
      {notice && <NotificationToast kind="success" message={notice} onDismiss={() => setNotice(null)} />}
      <div className="media-upload-panel">
        <div><p className="admin-eyebrow">Upload from your device</p><p>Choose an image or video file. Images: JPG, PNG, WEBP up to 20 MiB. Videos: MP4, WEBM, MOV up to 100 MB.</p></div>
        <div className="media-upload-controls">
          <label>Media type<select value={type} disabled={busy || Boolean(pendingAsset)} onChange={(event) => setType(event.target.value as "image" | "video")}><option value="image">Image</option><option value="video">Video</option></select></label>
          {type === "image" && <label>Alternative text<input value={altText} disabled={busy || Boolean(pendingAsset)} maxLength={500} onChange={(event) => setAltText(event.target.value)} placeholder="Describe the image" /></label>}
          <label className={`media-file-label${busy || pendingAsset ? " is-disabled" : ""}`} aria-disabled={busy || Boolean(pendingAsset)}>Choose a local file<input ref={input} type="file" accept={type === "image" ? ".jpg,.jpeg,.png,.webp" : ".mp4,.webm,.mov"} disabled={busy || Boolean(pendingAsset)} onChange={(event) => void addSelected(event.target.files?.[0])} /></label>
        </div>
        <UploadPageWarning active={uploadWarningActive} />
        {busy && operationMessage && <div className="media-progress" role="status"><span>{operationMessage}</span>{stage === "uploading" && <progress max={100} value={progress} />}</div>}
        <p className="media-upload-note">The backend verifies every asset before it is attached. Upload limits are client guidance; Cloudinary account limits also apply.</p>
      </div>
      <p className="media-order-note">Items are displayed in their saved order. Reordering is not available yet.</p>
      {project.media.length === 0 ? <div className="project-empty"><h2>No media attached.</h2><p>Upload an image or video to begin this project’s visual story.</p></div> : (
        <div className="media-project-grid">{[...project.media].sort((a, b) => a.displayOrder - b.displayOrder).map((media, index) => (
          <ProjectMediaCard key={media.id} media={media} index={index} disabled={busy || Boolean(pendingAsset)} onReplace={(file, text) => void submit(file, media.type, text, media.id)} onDelete={() => setDeleting(media)} />
        ))}</div>
      )}
      <p className="media-back-link"><Link href="/admin/media">View attached media overview</Link></p>
      <Dialog.Root open={Boolean(deleting)} onOpenChange={(open) => { if (!open) setDeleting(null); }}>
        <Dialog.Portal><Dialog.Backdrop className="project-dialog-backdrop" /><Dialog.Popup className="project-dialog">
          <p className="admin-eyebrow">Confirm removal</p><Dialog.Title className="project-dialog-title">Remove this media?</Dialog.Title>
          <Dialog.Description className="project-dialog-description">This removes the item from this project and schedules provider cleanup. Shared assets remain protected by the backend. A published project cannot lose its final media item.</Dialog.Description>
          <div className="project-dialog-actions"><Dialog.Close className="project-secondary-button">Keep media</Dialog.Close><button className="project-danger-button" disabled={busy} onClick={() => void confirmDelete()}>{busy ? "Removing…" : "Remove media"}</button></div>
        </Dialog.Popup></Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}

function ProjectMediaCard({ media, index, disabled, onReplace, onDelete }: { media: AdminMedia; index: number; disabled: boolean; onReplace: (file: File, altText: string) => void; onDelete: () => void }) {
  const [altText, setAltText] = useState(media.altText ?? "");
  const label = media.altText || `${media.type === "image" ? "Image" : "Video"} ${index + 1}`;
  return <article className="media-card">
    <MediaPreview media={media} label={label} />
    <div className="media-card-details"><div><span className="project-status">{media.type}</span><span className="media-order-label">Order {media.displayOrder + 1}</span></div><p>{label}</p><small>{media.format?.toUpperCase() ?? media.type}{media.durationSeconds ? ` · ${Math.round(media.durationSeconds)} sec` : ""}</small>
      {media.type === "image" && <label className="media-alt-label">Alternative text<input value={altText} disabled={disabled} maxLength={500} onChange={(event) => setAltText(event.target.value)} /></label>}
    </div>
    <div className="media-card-actions"><label className={`project-row-link${disabled ? " is-disabled" : ""}`} aria-disabled={disabled}>Replace<input className="visually-hidden" type="file" accept={media.type === "image" ? ".jpg,.jpeg,.png,.webp" : ".mp4,.webm,.mov"} disabled={disabled} onChange={(event) => { const file = event.target.files?.[0]; if (file) onReplace(file, altText); event.currentTarget.value = ""; }} /></label><button className="project-row-delete" disabled={disabled} onClick={onDelete}>Remove</button></div>
  </article>;
}

export type MediaPreviewItem = Pick<AdminMedia, "type" | "secureUrl" | "thumbnailUrl" | "altText">;

export function MediaPreview({ media, label }: { media: MediaPreviewItem; label: string }) {
  if (media.type === "video") return <video className="media-preview" controls preload="metadata" aria-label={label} src={media.secureUrl} poster={media.thumbnailUrl} />;
  return <Image className="media-preview" src={media.thumbnailUrl ?? media.secureUrl} alt={label} width={800} height={600} unoptimized loading="lazy" />;
}
