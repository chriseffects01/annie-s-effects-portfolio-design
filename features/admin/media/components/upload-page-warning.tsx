export const uploadPageWarningMessage =
  "Please don't refresh or close this page while your upload is in progress.";

export function UploadPageWarning({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <p className="upload-page-warning" role="note">
      {uploadPageWarningMessage}
    </p>
  );
}
