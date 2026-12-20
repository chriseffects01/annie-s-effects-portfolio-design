"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import type { ApiError } from "@/lib/api-client";
import { adminService } from "@/features/admin/services/admin-service";

const passwordRedirectDelay = 1400;

function isApiError(error: unknown): error is ApiError {
  return error instanceof Error;
}

export function AdminPasswordChangeForm() {
  const router = useRouter();
  const submitting = useRef(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!success) return;
    const timeout = window.setTimeout(
      () => router.replace("/admin/login?password=changed"),
      passwordRedirectDelay,
    );
    return () => window.clearTimeout(timeout);
  }, [router, success]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || success) return;

    const passwordLength = Array.from(newPassword).length;
    if (passwordLength < 12 || passwordLength > 128) {
      setError("Your new password must be between 12 and 128 characters.");
      return;
    }
    if (newPassword !== confirmation) {
      setError("The new passwords do not match.");
      return;
    }
    if (newPassword === currentPassword) {
      setError("Choose a new password that differs from your current password.");
      return;
    }

    submitting.current = true;
    setLoading(true);
    setError(null);
    try {
      await adminService.changePassword(
        currentPassword,
        newPassword,
        confirmation,
      );
      setSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmation("");
    } catch (reason) {
      setError(
        isApiError(reason)
          ? reason.message
          : "We couldn't update your password. Please try again.",
      );
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <section className="admin-settings-card" aria-labelledby="change-password-title">
      <p className="admin-settings-label">Security</p>
      <h2 id="change-password-title">Change password</h2>
      <p className="admin-muted">
        You’ll be asked to sign in again after your password changes.
      </p>
      {success ? (
        <p className="admin-settings-note" role="status">
          Password updated. Your other sessions have been signed out. Returning
          you to sign in…
        </p>
      ) : (
        <form className="admin-settings-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="account-current-password">Current password</label>
          <div className="admin-password-field">
            <input
              id="account-current-password"
              type={showCurrentPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "password-change-error" : undefined}
              value={currentPassword}
              onChange={(event) => {
                setCurrentPassword(event.target.value);
                setError(null);
              }}
            />
            <button
              className="admin-password-toggle"
              type="button"
              aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
              aria-pressed={showCurrentPassword}
              onClick={() => setShowCurrentPassword((visible) => !visible)}
            >
              {showCurrentPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          <label htmlFor="account-new-password">New password</label>
          <div className="admin-password-field">
            <input
              id="account-new-password"
              type={showNewPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              aria-invalid={Boolean(error)}
              aria-describedby="password-change-guidance"
              value={newPassword}
              onChange={(event) => {
                setNewPassword(event.target.value);
                setError(null);
              }}
            />
            <button
              className="admin-password-toggle"
              type="button"
              aria-label={showNewPassword ? "Hide new password" : "Show new password"}
              aria-pressed={showNewPassword}
              onClick={() => setShowNewPassword((visible) => !visible)}
            >
              {showNewPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          <p id="password-change-guidance" className="admin-settings-note">
            Use 12–128 characters; spaces are allowed.
          </p>
          <label htmlFor="account-confirm-password">Confirm new password</label>
          <div className="admin-password-field">
            <input
              id="account-confirm-password"
              type={showConfirmation ? "text" : "password"}
              autoComplete="new-password"
              required
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "password-change-error" : undefined}
              value={confirmation}
              onChange={(event) => {
                setConfirmation(event.target.value);
                setError(null);
              }}
            />
            <button
              className="admin-password-toggle"
              type="button"
              aria-label={showConfirmation ? "Hide confirmation" : "Show confirmation"}
              aria-pressed={showConfirmation}
              onClick={() => setShowConfirmation((visible) => !visible)}
            >
              {showConfirmation ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {error && (
            <p id="password-change-error" className="admin-form-error" role="alert">
              {error}
            </p>
          )}
          <button
            className="admin-button"
            type="submit"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? "Updating password…" : "Update password"}
          </button>
        </form>
      )}
    </section>
  );
}
