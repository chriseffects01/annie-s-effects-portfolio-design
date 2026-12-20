import { adminService } from "@/features/admin/services/admin-service";
import type { AdminMediaLibraryFilters, UploadAuthorization } from "@/features/admin/services/admin-service";

export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
export const CLOUDINARY_SINGLE_UPLOAD_BYTES = 100_000_000;

export type UploadProgress = (percent: number) => void;

export function validateMediaFile(file: File, mediaType: "image" | "video", signedLimit?: number) {
  const allowed = mediaType === "image" ? ["jpg", "jpeg", "png", "webp"] : ["mp4", "webm", "mov"];
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!allowed.includes(extension)) {
    throw new Error(`Choose a supported ${mediaType} file (${allowed.join(", ")}).`);
  }
  const max = mediaType === "image"
    ? Math.min(MAX_IMAGE_BYTES, signedLimit ?? MAX_IMAGE_BYTES)
    : Math.min(CLOUDINARY_SINGLE_UPLOAD_BYTES, signedLimit ?? CLOUDINARY_SINGLE_UPLOAD_BYTES);
  if (file.size > max) {
    throw new Error(`This file exceeds the ${mediaType === "image" ? "20 MiB" : "100 MB"} upload limit.`);
  }
}

export function uploadSignedMedia(
  file: File,
  authorization: UploadAuthorization,
  onProgress: UploadProgress = () => undefined,
): Promise<string> {
  validateMediaFile(file, authorization.resourceType, authorization.clientLimits.maxFileSizeBytes);
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const form = new FormData();
    form.append("file", file);
    form.append("api_key", authorization.apiKey);
    form.append("timestamp", String(authorization.timestamp));
    form.append("signature", authorization.signature);
    Object.entries(authorization.uploadParams).forEach(([key, value]) => form.append(key, value));
    xhr.open("POST", authorization.uploadUrl);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onerror = () => reject(new Error("The upload connection failed. Try again."));
    xhr.onabort = () => reject(new Error("The upload was cancelled."));
    xhr.onload = () => {
      let result: unknown;
      try { result = JSON.parse(xhr.responseText); } catch { result = null; }
      if (xhr.status < 200 || xhr.status >= 300) {
        const message = typeof result === "object" && result !== null && "error" in result &&
          typeof result.error === "object" && result.error !== null && "message" in result.error &&
          typeof result.error.message === "string" ? result.error.message : "Cloudinary could not accept this upload.";
        reject(new Error(message));
        return;
      }
      const publicId = typeof result === "object" && result !== null && "public_id" in result && typeof result.public_id === "string"
        ? result.public_id : null;
      const signedPublicId = authorization.uploadParams.public_id;
      const folderPrefixedPublicId = `${authorization.uploadParams.folder}/${signedPublicId}`;
      if (
        !publicId ||
        (publicId !== signedPublicId && publicId !== folderPrefixedPublicId)
      ) {
        reject(new Error("The upload response did not match the signed asset."));
        return;
      }
      resolve(publicId);
    };
    onProgress(0);
    xhr.send(form);
  });
}

export const mediaService = {
  async upload(file: File, mediaType: "image" | "video", onProgress: UploadProgress) {
    validateMediaFile(file, mediaType);
    const authorization = await adminService.requestUploadSignature(mediaType);
    if (authorization.resourceType !== mediaType) throw new Error("The upload authorization did not match the selected media type.");
    validateMediaFile(file, mediaType, authorization.clientLimits.maxFileSizeBytes);
    return uploadSignedMedia(file, authorization, onProgress);
  },
  async uploadAndAttach(projectId: string, file: File, mediaType: "image" | "video", altText: string, onProgress: UploadProgress) {
    const publicId = await mediaService.upload(file, mediaType, onProgress);
    return mediaService.attachUploaded(projectId, publicId, altText);
  },
  attachUploaded: (projectId: string, publicId: string, altText: string) =>
    adminService.attachVerifiedMedia(projectId, publicId, altText.trim() || undefined),
  async uploadAndReplace(projectId: string, mediaId: string, file: File, mediaType: "image" | "video", altText: string, onProgress: UploadProgress) {
    const publicId = await mediaService.upload(file, mediaType, onProgress);
    return mediaService.replaceUploaded(projectId, mediaId, publicId, altText);
  },
  replaceUploaded: (projectId: string, mediaId: string, publicId: string, altText: string) =>
    adminService.replaceVerifiedMedia(projectId, mediaId, publicId, altText.trim() || undefined),
  remove: (projectId: string, mediaId: string) => adminService.deleteMedia(projectId, mediaId),
  listMediaLibrary: (filters: AdminMediaLibraryFilters = {}) => adminService.listMediaLibrary(filters),
  async listProjectOptions() {
    const projects = await adminService.listAllProjects();
    return projects.map(({ id, title }) => ({ id, title }));
  },
};
