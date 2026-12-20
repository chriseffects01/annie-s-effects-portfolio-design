"use client";

import { useRef, useState } from "react";
import type { AdminProject } from "@/features/admin/services/admin-service";
import { mediaService } from "@/features/admin/media/services/media-service";
import { useUploadPageWarning } from "@/features/admin/media/hooks/use-upload-page-warning";

type PendingAsset = { publicId: string; mediaId?: string; altText: string };
type OperationStage = "idle" | "preparing" | "uploading" | "verifying" | "pending" | "removing";

export function useProjectMedia(initialProject: AdminProject) {
  const [project, setProject] = useState(initialProject);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<OperationStage>("idle");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingAsset, setPendingAsset] = useState<PendingAsset | null>(null);
  const lock = useRef(false);
  const uploadWarningActive =
    stage === "preparing" ||
    stage === "uploading" ||
    stage === "verifying" ||
    stage === "pending";
  useUploadPageWarning(uploadWarningActive || Boolean(pendingAsset));

  async function submit(file: File, type: "image" | "video", altText: string, mediaId?: string) {
    if (lock.current) return false;
    if (type === "image" && !altText.trim()) { setError("Add alternative text before uploading an image."); return false; }
    lock.current = true;
    setBusy(true); setError(null); setNotice(null); setProgress(0); setStage("preparing");
    let uploaded = false;
    try {
      const publicId = await mediaService.upload(file, type, (value) => {
        setProgress(value);
        setStage("uploading");
      });
      uploaded = true;
      setPendingAsset({ publicId, mediaId, altText });
      setStage("verifying");
      await persist(publicId, altText, mediaId);
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The media could not be uploaded.");
      setStage(uploaded ? "pending" : "idle");
      return false;
    } finally { lock.current = false; setBusy(false); }
  }

  async function persist(publicId: string, altText: string, mediaId?: string) {
    const response = mediaId
      ? await mediaService.replaceUploaded(project.id, mediaId, publicId, altText)
      : { project: await mediaService.attachUploaded(project.id, publicId, altText) };
    setProject(response.project);
    setPendingAsset(null);
    setStage("idle");
    const cleanup = "oldAssetCleanup" in response ? response.oldAssetCleanup : null;
    setNotice(cleanup && cleanup.status !== "completed"
      ? cleanup.status === "failed"
        ? "Replacement saved, but cleanup of the previous asset failed and needs attention."
        : "Replacement saved. Cleanup of the previous asset is still pending."
      : mediaId ? "Media replaced and verified." : "Media attached and verified.");
  }

  async function retryAttachment() {
    if (!pendingAsset || lock.current) return;
    lock.current = true; setBusy(true); setError(null); setStage("verifying");
    try { await persist(pendingAsset.publicId, pendingAsset.altText, pendingAsset.mediaId); }
    catch (reason) {
      setError(reason instanceof Error ? reason.message : "Verification could not be completed. Retry safely.");
      setStage("pending");
    }
    finally { lock.current = false; setBusy(false); }
  }

  async function remove(mediaId: string) {
    if (lock.current) return false;
    lock.current = true; setBusy(true); setError(null); setNotice(null); setStage("removing");
    try {
      const result = await mediaService.remove(project.id, mediaId);
      setProject(result.project);
      setStage("idle");
      setNotice(result.cleanupJob.status === "completed"
        ? "Media removed and cleanup completed."
        : result.cleanupJob.status === "failed"
          ? "Media removed from the project, but asset cleanup failed and needs attention."
          : "Media removed from the project. Asset cleanup is still pending.");
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Media could not be removed.");
      setStage("idle");
      return false;
    } finally { lock.current = false; setBusy(false); }
  }

  return {
    project,
    busy,
    progress,
    stage,
    uploadWarningActive: uploadWarningActive || Boolean(pendingAsset),
    error,
    notice,
    pendingAsset,
    submit,
    retryAttachment,
    remove,
    setNotice,
  };
}
