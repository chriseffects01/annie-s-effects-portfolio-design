"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Clapperboard, Film } from "lucide-react";
import { adminService } from "@/features/admin/services/admin-service";
import type { AdminFeaturedVideo } from "@/features/admin/services/admin-service";
import { mediaService } from "@/features/admin/media/services/media-service";
import { UploadPageWarning } from "@/features/admin/media/components/upload-page-warning";
import { useUploadPageWarning } from "@/features/admin/media/hooks/use-upload-page-warning";

export function BehindScenesOverview() {
  const [video, setVideo] = useState<AdminFeaturedVideo | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [pendingPublicId, setPendingPublicId] = useState<string | null>(null);
  const [stage, setStage] = useState<"idle" | "preparing" | "uploading" | "saving" | "pending">("idle");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const operationLock = useRef(false);
  useUploadPageWarning(busy || Boolean(pendingPublicId));

  const loadVideo = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setVideo(await adminService.getFeaturedBehindScenesVideo());
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "The featured video could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminService.getFeaturedBehindScenesVideo().then(
      (featuredVideo) => {
        if (!active) return;
        setVideo(featuredVideo);
        setLoading(false);
      },
      (loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "The featured video could not be loaded.",
        );
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const saveUploadedVideo = useCallback(async (publicId: string) => {
    setStage("saving");
    setError(null);
    setNotice(null);
    try {
      const savedVideo =
        await adminService.replaceFeaturedBehindScenesVideo(publicId);
      setVideo(savedVideo);
      setPendingPublicId(null);
      setStage("idle");
      setNotice("The featured video has been updated.");
      return true;
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "The uploaded video could not be saved.",
      );
      setStage("pending");
      return false;
    }
  }, []);

  async function uploadSelectedVideo(file?: File) {
    if (!file || operationLock.current) return;
    operationLock.current = true;
    setBusy(true);
    setError(null);
    setNotice(null);
    setProgress(0);
    setPendingPublicId(null);
    setStage("preparing");
    try {
      const publicId = await mediaService.upload(file, "video", (value) => {
        setProgress(value);
        setStage("uploading");
      });
      setPendingPublicId(publicId);
      setStage("saving");
      await saveUploadedVideo(publicId);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "The video could not be uploaded.",
      );
      setStage("idle");
    } finally {
      operationLock.current = false;
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function retrySave() {
    if (!pendingPublicId || operationLock.current) return;
    operationLock.current = true;
    setBusy(true);
    try {
      await saveUploadedVideo(pendingPublicId);
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  const uploadDisabled = loading || busy || Boolean(pendingPublicId);
  const progressMessage = stage === "preparing"
    ? "Preparing secure upload…"
    : stage === "uploading"
      ? `Uploading video… ${progress}%`
      : stage === "saving"
        ? "Verifying and saving featured video…"
        : null;

  return (
    <section className="bts-page" aria-labelledby="bts-title">
      <header className="bts-page-header">
        <div>
          <p className="admin-eyebrow">Studio workspace</p>
          <h1 id="bts-title">Behind-the-Scenes</h1>
          <p className="admin-muted">
            Manage the one featured video shown on the About page. This video
            is independent of your portfolio projects.
          </p>
        </div>
      </header>

      <section className="bts-featured-panel" aria-labelledby="bts-video-title">
        <div className="bts-featured-heading">
          <div>
            <p className="admin-eyebrow">Featured video</p>
            <h2 id="bts-video-title">About page playback</h2>
          </div>
          <span className="bts-featured-icon" aria-hidden="true">
            <Clapperboard size={20} />
          </span>
        </div>

        {loading ? (
          <p className="bts-state" role="status">Loading featured video…</p>
        ) : error && !video ? (
          <div className="bts-state" role="alert">
            <p>{error}</p>
            <button className="admin-button" onClick={() => void loadVideo()}>
              Retry
            </button>
          </div>
        ) : video ? (
          <div className="bts-current-video">
            <video
              controls
              controlsList="nodownload"
              playsInline
              preload="metadata"
              aria-label="Currently featured Behind-the-Scenes video"
              src={video.secureUrl}
            />
            <p>
              Current video · {video.format.toUpperCase()}
              {video.durationSeconds
                ? ` · ${Math.round(video.durationSeconds)} sec`
                : ""}
            </p>
          </div>
        ) : (
          <div className="bts-empty-state">
            <span className="bts-empty-icon" aria-hidden="true">
              <Film size={20} />
            </span>
            <h2>No video featured yet</h2>
            <p>Upload a video to feature it on the public About page.</p>
          </div>
        )}

        {error && video && <p className="project-feedback is-error" role="alert">{error}</p>}
        {notice && <p className="project-feedback is-success" role="status">{notice}</p>}
        {busy && progressMessage && (
          <div className="media-progress" role="status">
            <span>{progressMessage}</span>
            {stage === "uploading" && <progress max={100} value={progress} />}
          </div>
        )}
        <UploadPageWarning active={busy || Boolean(pendingPublicId)} />
        {pendingPublicId && error && (
          <div className="bts-retry-panel">
            <p>The upload is complete. Retry saving it without uploading the file again.</p>
            <button className="admin-button" disabled={busy} onClick={() => void retrySave()}>
              Retry save
            </button>
          </div>
        )}

        <div className="bts-upload-panel">
          <div>
            <p className="admin-eyebrow">Upload from your device</p>
            <p>Supported formats: MP4, WEBM, MOV. Maximum file size: 100 MB.</p>
          </div>
          <label className={`admin-button bts-upload-button${uploadDisabled ? " is-disabled" : ""}`} aria-disabled={uploadDisabled}>
            {video ? "Replace featured video" : "Upload featured video"}
            <input
              ref={inputRef}
              type="file"
              accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
              disabled={uploadDisabled}
              onChange={(event) => void uploadSelectedVideo(event.target.files?.[0])}
            />
          </label>
        </div>
      </section>
    </section>
  );
}
